//! What a PDF holds of one kind, thing by thing, so that what a copy is made
//! without can be read before it goes. The window of
//! *Unclutter file…* lists the kinds ([`holds`](super::holds)); a kind
//! unfolded asks for its things here, in a child with limits as the kinds
//! are read ([`without::things`](super::without::things)).
//!
//! Each thing is a line that can be read: a comment by its kind, who wrote it
//! and what is written in it; a link by where it leads; a bookmark by its
//! title, as deep as it is nested; an attached file by its name, size and
//! what it is said to be; a field of a form by its name and what is written
//! or chosen in it; a script by where it runs and its code; a thumbnail as
//! the picture it is; what the file says of itself field by field; what a
//! program left by whose it is; the words under a scan page by page. What
//! lies on a page has its page, and where it lies on it as it is drawn.
//!
//! Bounded, since this reads files from anywhere: at most [`MOST_THINGS`] of
//! a kind with how many there are in all, the text of a thing cut at
//! [`LONGEST_TEXT`] characters and a script at [`LONGEST_SCRIPT`]. Text is
//! made of the PDF's strings as the rest of the core makes it
//! (PDFDocEncoding, UTF-16, UTF-8). What cannot be read is passed over.

use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};

use lopdf::content::{Content, Operation};
use lopdf::{Dictionary, Document, Object, ObjectId};
use serde::{Deserialize, Serialize};

use super::holds::{Kind, picture_of, weight};
use super::without::{
    self, DEEPEST, MOST_ENTRIES, Marking, SHOWING, UNSEEN, annotations, catalog_part, dict_of, does_something,
    is_script, marking, name_of,
};
use crate::error::{Error, IoContext, Result};
use crate::import::pdf::{page_text, text_string, xmp_packet};
use crate::ocr::drawing::Frame;
use crate::ocr::searchable::{INLINE, decoded_contents, inherited, quarters, rectangle, shown, take_inline_images};
use crate::tools::STOPPED;
use crate::tr;
use crate::unpacking::{LARGEST_UNPACKED, unpacked_within};

/// How many things of a kind are given at the most.
pub const MOST_THINGS: usize = 500;

/// How many thumbnails are given, each as its picture.
pub const MOST_THUMBNAILS: usize = 12;

/// The longest text of a thing, in characters; what is longer is cut.
pub const LONGEST_TEXT: usize = 4_000;

/// The longest script, in characters.
pub const LONGEST_SCRIPT: usize = 20_000;

/// How large a stream is unpacked to be read here (a script, the XMP).
const LARGEST_READ: u64 = 4 << 20;

/// Where a thing lies on its page as the page is drawn, turned and cropped
/// as it is shown: parts of the page's width and height, from its top left,
/// each from 0 to 1.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Place {
    pub left: f32,
    pub top: f32,
    pub width: f32,
    pub height: f32,
}

/// What a thing is, where that is to be said: of a comment its kind, of a
/// link where it leads, of a script where it runs, of what the file says of
/// itself where it says it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum What {
    // Comments and markings.
    Note,
    Highlight,
    Underline,
    StruckOut,
    /// Text written on the page (`FreeText`).
    Text,
    Line,
    Shape,
    /// A drawing by hand (`Ink`).
    Drawing,
    Stamp,
    /// Any other marking.
    Marking,
    // Links.
    /// An address on the web or elsewhere: the thing's text.
    Address,
    /// A page of the file: the thing's `to`.
    Page,
    /// A place named in the file: the thing's text.
    Named,
    /// Another file: the thing's text.
    File,
    // Scripts.
    /// When the file is opened.
    Opening,
    /// By a name of the file's: the thing's name.
    ByName,
    /// At a field of a form: the thing's name.
    Field,
    /// When a page is opened or closed: the thing's page.
    OnPage,
    /// At a comment or a link on a page.
    AtMarking,
    /// When the document is closed, saved or printed.
    Document,
    // What the file says of itself.
    /// The information dictionary.
    Information,
    /// The description in XMP.
    Xmp,
}

/// One thing a PDF holds, as a line that can be read. What does not apply
/// to its kind is left out.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Thing {
    pub what: Option<What>,
    /// Who wrote a comment; the title of a bookmark; the name of a file, a
    /// field, a script, a field of what the file says of itself, or a program.
    pub name: Option<String>,
    /// What is written in it: a comment's words, a link's address, what is
    /// said a file is, a field's value, a script's code, the words under a scan.
    pub text: Option<String>,
    /// The page it lies on, counted from one.
    pub page: Option<usize>,
    /// Where it lies on its page.
    pub place: Option<Place>,
    /// The page a link or a bookmark leads to, counted from one.
    pub to: Option<usize>,
    /// How deep a bookmark is nested: nought at the top.
    pub depth: usize,
    /// How large an attached file, or what a program left, is in bytes.
    pub bytes: Option<u64>,
    /// A thumbnail, as a PNG in base64.
    pub picture: Option<String>,
}

/// What a PDF holds of one kind: the things, at most [`MOST_THINGS`] of
/// them, and how many there are in all.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Things {
    pub kind: Kind,
    pub things: Vec<Thing>,
    pub total: usize,
}

/// The things gathered, the first kept and the rest counted.
struct Gathered {
    most: usize,
    things: Vec<Thing>,
    total: usize,
}

impl Gathered {
    fn new(most: usize) -> Gathered {
        Gathered { most, things: Vec::new(), total: 0 }
    }

    /// Whether another thing would be kept, and not only counted.
    fn wants(&self) -> bool {
        self.things.len() < self.most
    }

    fn put(&mut self, thing: impl FnOnce() -> Thing) {
        self.total += 1;
        if self.wants() {
            self.things.push(thing());
        }
    }

    fn of(self, kind: Kind) -> Things {
        Things { kind, things: self.things, total: self.total }
    }
}

/// A text no longer than `most` characters: cut, with an ellipsis, where it is longer.
fn cut(text: &str, most: usize) -> String {
    let text = text.trim();
    match text.char_indices().nth(most) {
        Some((at, _)) => format!("{}…", text[..at].trim_end()),
        None => text.to_owned(),
    }
}

/// A string of the file's as text, cut; nothing where it says nothing.
fn words(doc: &Document, object: Option<&Object>, most: usize) -> Option<String> {
    let (_, object) = doc.dereference(object?).ok()?;
    let text = match object {
        Object::String(..) => text_string(object)?,
        Object::Name(name) => String::from_utf8_lossy(name).into_owned(),
        Object::Stream(stream) => String::from_utf8_lossy(&unpacked_within(stream, LARGEST_READ)?).into_owned(),
        _ => return None,
    };
    let text = cut(&text, most);
    (!text.is_empty()).then_some(text)
}

// ---------------------------------------------------------------------------
// The pages, and where a thing lies on one
// ---------------------------------------------------------------------------

/// The pages of the file: the number of each, by its object, and how each is drawn.
struct Pages {
    numbers: HashMap<ObjectId, usize>,
    frames: HashMap<ObjectId, Frame>,
    order: Vec<ObjectId>,
}

impl Pages {
    fn of(doc: &Document) -> Pages {
        let order: Vec<ObjectId> = doc.page_iter().collect();
        let numbers = order.iter().enumerate().map(|(i, id)| (*id, i + 1)).collect();
        let frames = order.iter().filter_map(|id| Some((*id, frame_of(doc, doc.get_dictionary(*id).ok()?)))).collect();
        Pages { numbers, frames, order }
    }

    /// Where a rectangle of the page's own space lies on the page as it is drawn.
    fn place(&self, page: ObjectId, rect: Option<[f32; 4]>) -> Option<Place> {
        place_on(self.frames.get(&page)?, rect?)
    }
}

/// How a page is drawn, as hayro draws it (`Frame::of_hayro`): what of it
/// is shown, within the media box, turned as the page says.
pub(super) fn frame_of(doc: &Document, page: &Dictionary) -> Frame {
    let media =
        inherited(doc, page, b"MediaBox").and_then(|m| rectangle(doc, m)).unwrap_or([0.0, 0.0, 595.276, 841.89]);
    let crop = shown(doc, page);
    let turned = quarters(doc, page) as u8;
    let (wide, high) = (crop[2] - crop[0], crop[3] - crop[1]);
    let size = if turned % 2 == 1 { (high, wide) } else { (wide, high) };
    Frame { size, media_top: media[3], crop, turned }
}

/// Where a rectangle of a page's own space (left, bottom, right, top) lies
/// on the page as it is drawn, as parts of it; what lies off the page is
/// held to its edge.
pub(super) fn place_on(frame: &Frame, [x0, y0, x1, y1]: [f32; 4]) -> Option<Place> {
    let (left, top, right, bottom) = frame.place((x0, frame.media_top - y1, x1, frame.media_top - y0));
    let (wide, high) = frame.size;
    if !(wide > 0.0 && high > 0.0) {
        return None;
    }
    let part = |v: f32, of: f32| (v / of).clamp(0.0, 1.0);
    let (left, top, right, bottom) = (part(left, wide), part(top, high), part(right, wide), part(bottom, high));
    [left, top, right, bottom].iter().all(|v| v.is_finite()).then_some(Place {
        left,
        top,
        width: right - left,
        height: bottom - top,
    })
}

fn rect_of(doc: &Document, dict: &Dictionary) -> Option<[f32; 4]> {
    rectangle(doc, doc.dereference(dict.get(b"Rect").ok()?).ok()?.1)
}

/// Every annotation on the pages, in their order: the page it lies on, the
/// annotation, and its object where it has one of its own.
fn every_annotation(doc: &Document, pages: &Pages, stop: &AtomicBool) -> Result<Vec<(ObjectId, Object)>> {
    let mut out = Vec::new();
    for page in &pages.order {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let Ok(dict) = doc.get_dictionary(*page) else { continue };
        for annotation in annotations(doc, dict) {
            if out.len() >= MOST_ENTRIES {
                return Ok(out);
            }
            out.push((*page, annotation));
        }
    }
    Ok(out)
}

fn stopped() -> Error {
    Error::Refused { kind: STOPPED, message: tr!("core-pdf-copy-stopped") }
}

// ---------------------------------------------------------------------------
// Where a link or a bookmark leads
// ---------------------------------------------------------------------------

/// The places named in the file, by their names: the catalogue's `Dests`
/// and the name tree `Dests`, read once.
struct Named {
    places: HashMap<Vec<u8>, Object>,
}

impl Named {
    fn of(doc: &Document) -> Named {
        let mut places = HashMap::new();
        if let Some(dests) = catalog_part(doc, b"Dests") {
            for (name, place) in dests.iter().take(MOST_ENTRIES) {
                places.insert(name.clone(), place.clone());
            }
        }
        if let Some(tree) = catalog_part(doc, b"Names").and_then(|n| n.get(b"Dests").ok()) {
            let mut pairs = Vec::new();
            name_tree(doc, tree, 0, &mut HashSet::new(), &mut pairs);
            for (name, place) in pairs {
                places.entry(name).or_insert(place);
            }
        }
        Named { places }
    }

    /// The page a destination leads to, counted from one: a page and how
    /// it is shown, a name of the file's for one, or a dictionary that holds one.
    fn page(&self, doc: &Document, pages: &Pages, destination: &Object, depth: usize) -> Option<usize> {
        if depth > 3 {
            return None;
        }
        match doc.dereference(destination).ok()?.1 {
            Object::Array(items) => pages.numbers.get(&items.first()?.as_reference().ok()?).copied(),
            Object::Name(name) | Object::String(name, _) => {
                self.page(doc, pages, self.places.get(name.as_slice())?, depth + 1)
            }
            Object::Dictionary(dict) => self.page(doc, pages, dict.get(b"D").ok()?, depth + 1),
            _ => None,
        }
    }
}

/// The pairs of a name tree, its keys as they are written, in its leaves.
fn name_tree(
    doc: &Document,
    node: &Object,
    depth: usize,
    seen: &mut HashSet<ObjectId>,
    out: &mut Vec<(Vec<u8>, Object)>,
) {
    if depth > DEEPEST || out.len() >= MOST_ENTRIES {
        return;
    }
    if let Object::Reference(id) = node
        && !seen.insert(*id)
    {
        return;
    }
    let Some(dict) = dict_of(doc, node) else { return };
    if let Some(pairs) =
        dict.get(b"Names").ok().and_then(|n| doc.dereference(n).ok()).and_then(|(_, n)| n.as_array().ok())
    {
        for pair in pairs.chunks(2) {
            if let [key, value] = pair
                && let Ok((_, Object::String(key, _))) = doc.dereference(key)
            {
                out.push((key.clone(), value.clone()));
            }
        }
    }
    if let Some(kids) =
        dict.get(b"Kids").ok().and_then(|k| doc.dereference(k).ok()).and_then(|(_, k)| k.as_array().ok())
    {
        for kid in kids {
            name_tree(doc, kid, depth + 1, seen, out);
        }
    }
}

/// The name of a file as a file specification gives it: its name in
/// Unicode where it has one, else its name, else a string that is the name.
fn file_name(doc: &Document, spec: &Object) -> Option<String> {
    match doc.dereference(spec).ok()?.1 {
        Object::Dictionary(spec) => {
            words(doc, spec.get(b"UF").ok(), LONGEST_TEXT).or_else(|| words(doc, spec.get(b"F").ok(), LONGEST_TEXT))
        }
        other => words(doc, Some(other), LONGEST_TEXT),
    }
}

/// Where an action leads, for a link: an address, a page, a place named in
/// the file, or another file; of any other action its name.
fn leads_to(doc: &Document, pages: &Pages, named: &Named, link: &Dictionary) -> Thing {
    if let Ok(destination) = link.get(b"Dest") {
        return destination_thing(doc, pages, named, destination);
    }
    let Some(action) = link.get(b"A").ok().and_then(|a| dict_of(doc, a)) else { return Thing::default() };
    match name_of(action, b"S") {
        b"URI" => Thing {
            what: Some(What::Address),
            text: words(doc, action.get(b"URI").ok(), LONGEST_TEXT),
            ..Thing::default()
        },
        b"GoTo" => action.get(b"D").map_or_else(|_| Thing::default(), |d| destination_thing(doc, pages, named, d)),
        b"GoToR" | b"GoToE" | b"Launch" => Thing {
            what: Some(What::File),
            text: action.get(b"F").ok().and_then(|f| file_name(doc, f)),
            ..Thing::default()
        },
        other => {
            Thing { text: (!other.is_empty()).then(|| String::from_utf8_lossy(other).into_owned()), ..Thing::default() }
        }
    }
}

fn destination_thing(doc: &Document, pages: &Pages, named: &Named, destination: &Object) -> Thing {
    match doc.dereference(destination).map(|(_, d)| d) {
        Ok(Object::Name(name) | Object::String(name, _)) => {
            let name = if matches!(doc.dereference(destination), Ok((_, Object::String(..)))) {
                text_string(&Object::string_literal(name.clone()))
            } else {
                Some(String::from_utf8_lossy(name).into_owned())
            };
            Thing { what: Some(What::Named), text: name.map(|n| cut(&n, LONGEST_TEXT)), ..Thing::default() }
        }
        _ => Thing { what: Some(What::Page), to: named.page(doc, pages, destination, 0), ..Thing::default() },
    }
}

// ---------------------------------------------------------------------------
// Each kind
// ---------------------------------------------------------------------------

fn comment_what(subtype: &[u8]) -> What {
    match subtype {
        b"Text" => What::Note,
        b"Highlight" => What::Highlight,
        b"Underline" | b"Squiggly" => What::Underline,
        b"StrikeOut" => What::StruckOut,
        b"FreeText" => What::Text,
        b"Line" | b"PolyLine" => What::Line,
        b"Square" | b"Circle" | b"Polygon" => What::Shape,
        b"Ink" => What::Drawing,
        b"Stamp" => What::Stamp,
        _ => What::Marking,
    }
}

fn comments(doc: &Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    let mut out = Gathered::new(MOST_THINGS);
    for (page, annotation) in every_annotation(doc, pages, stop)? {
        let Some((Marking::Comment, false)) = marking(doc, &annotation) else { continue };
        let Some(dict) = dict_of(doc, &annotation) else { continue };
        out.put(|| Thing {
            what: Some(comment_what(name_of(dict, b"Subtype"))),
            name: words(doc, dict.get(b"T").ok(), LONGEST_TEXT),
            text: words(doc, dict.get(b"Contents").ok(), LONGEST_TEXT),
            page: pages.numbers.get(&page).copied(),
            place: pages.place(page, rect_of(doc, dict)),
            ..Thing::default()
        });
    }
    Ok(out)
}

fn links(doc: &Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    let named = Named::of(doc);
    let mut out = Gathered::new(MOST_THINGS);
    for (page, annotation) in every_annotation(doc, pages, stop)? {
        let Some((Marking::Link, false)) = marking(doc, &annotation) else { continue };
        let Some(dict) = dict_of(doc, &annotation) else { continue };
        out.put(|| Thing {
            page: pages.numbers.get(&page).copied(),
            place: pages.place(page, rect_of(doc, dict)),
            ..leads_to(doc, pages, &named, dict)
        });
    }
    Ok(out)
}

fn bookmarks(doc: &Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    let named = Named::of(doc);
    let mut out = Gathered::new(MOST_THINGS);
    let first = catalog_part(doc, b"Outlines").and_then(|o| o.get(b"First").ok()).cloned();
    // Depth first, as the outline is read: each item, then what is within it, then the next.
    let mut waiting: Vec<(Object, usize)> = first.into_iter().map(|f| (f, 0)).collect();
    let mut seen = HashSet::new();
    while let Some((at, depth)) = waiting.pop() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let Ok(id) = at.as_reference() else { continue };
        if depth > DEEPEST || seen.len() > MOST_ENTRIES || !seen.insert(id) {
            continue;
        }
        let Ok(item) = doc.get_dictionary(id) else { continue };
        out.put(|| {
            let led = match (item.get(b"Dest"), item.get(b"A").ok().and_then(|a| dict_of(doc, a))) {
                (Ok(destination), _) => named.page(doc, pages, destination, 0),
                (_, Some(action)) if name_of(action, b"S") == b"GoTo" => {
                    action.get(b"D").ok().and_then(|d| named.page(doc, pages, d, 0))
                }
                _ => None,
            };
            Thing { name: words(doc, item.get(b"Title").ok(), LONGEST_TEXT), to: led, depth, ..Thing::default() }
        });
        if let Ok(next) = item.get(b"Next") {
            waiting.push((next.clone(), depth));
        }
        if let Ok(within) = item.get(b"First") {
            waiting.push((within.clone(), depth + 1));
        }
    }
    Ok(out)
}

/// A file attached: its name, how large it is, and what it is said to be.
fn attached_file(doc: &Document, spec: &Object, key: Option<&[u8]>) -> Thing {
    let dict = dict_of(doc, spec);
    let name = file_name(doc, spec).or_else(|| {
        key.map(|k| cut(&text_string(&Object::string_literal(k.to_vec())).unwrap_or_default(), LONGEST_TEXT))
    });
    let held = dict
        .and_then(|d| d.get(b"EF").ok())
        .and_then(|ef| dict_of(doc, ef))
        .and_then(|ef| ef.get(b"UF").or_else(|_| ef.get(b"F")).ok())
        .and_then(|f| doc.dereference(f).ok())
        .and_then(|(_, f)| f.as_stream().ok());
    let size = held.and_then(|stream| {
        let said = stream.dict.get(b"Params").ok().and_then(|p| dict_of(doc, p)).and_then(|p| p.get(b"Size").ok());
        said.and_then(|s| doc.dereference(s).ok())
            .and_then(|(_, s)| s.as_i64().ok())
            .and_then(|s| u64::try_from(s).ok())
    });
    let said_size =
        dict.and_then(|d| d.get(b"DL").ok()).and_then(|s| s.as_i64().ok()).and_then(|s| u64::try_from(s).ok());
    let stored = held.map(|stream| stream.content.len() as u64);
    let described = dict.and_then(|d| words(doc, d.get(b"Desc").ok(), LONGEST_TEXT));
    let kind = held.and_then(|stream| words(doc, stream.dict.get(b"Subtype").ok(), LONGEST_TEXT));
    Thing { name, bytes: size.or(said_size).or(stored), text: described.or(kind), ..Thing::default() }
}

fn attached(doc: &Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    let mut out = Gathered::new(MOST_THINGS);
    // A file named in two places is one file.
    let mut seen: HashSet<ObjectId> = HashSet::new();
    let mut first_time = |spec: &Object| spec.as_reference().map_or(true, |id| seen.insert(id));
    if let Some(tree) = catalog_part(doc, b"Names").and_then(|n| n.get(b"EmbeddedFiles").ok()) {
        let mut pairs = Vec::new();
        name_tree(doc, tree, 0, &mut HashSet::new(), &mut pairs);
        for (key, spec) in pairs {
            if first_time(&spec) {
                out.put(|| attached_file(doc, &spec, Some(&key)));
            }
        }
    }
    let associated = doc
        .catalog()
        .ok()
        .and_then(|c| c.get(b"AF").ok())
        .and_then(|a| doc.dereference(a).ok())
        .and_then(|(_, a)| a.as_array().ok())
        .cloned()
        .unwrap_or_default();
    for spec in associated.iter().take(MOST_ENTRIES) {
        if first_time(spec) {
            out.put(|| attached_file(doc, spec, None));
        }
    }
    for (page, annotation) in every_annotation(doc, pages, stop)? {
        let Some((Marking::Attached, false)) = marking(doc, &annotation) else { continue };
        let Some(dict) = dict_of(doc, &annotation) else { continue };
        let Ok(spec) = dict.get(b"FS") else { continue };
        if first_time(spec) {
            out.put(|| Thing {
                page: pages.numbers.get(&page).copied(),
                place: pages.place(page, rect_of(doc, dict)),
                ..attached_file(doc, spec, None)
            });
        }
    }
    Ok(out)
}

/// A field of a form as it is found: its whole name, the field, and the widgets it is drawn by.
struct Field {
    name: String,
    field: Object,
    widgets: Vec<Object>,
}

/// The fields of a form that hold a value, each by its whole name, in the order of the form.
fn form_fields(doc: &Document) -> Vec<Field> {
    fn walk(
        doc: &Document,
        node: &Object,
        parent: &str,
        depth: usize,
        seen: &mut HashSet<ObjectId>,
        out: &mut Vec<Field>,
    ) {
        if depth > DEEPEST || seen.len() > MOST_ENTRIES || out.len() >= MOST_ENTRIES {
            return;
        }
        if let Object::Reference(id) = node
            && !seen.insert(*id)
        {
            return;
        }
        let Some(field) = dict_of(doc, node) else { return };
        let own = words(doc, field.get(b"T").ok(), LONGEST_TEXT);
        let name = match (parent, own) {
            ("", Some(own)) => own,
            (parent, Some(own)) => format!("{parent}.{own}"),
            (parent, None) => parent.to_owned(),
        };
        let kids: Vec<Object> = field
            .get(b"Kids")
            .ok()
            .and_then(|k| doc.dereference(k).ok())
            .and_then(|(_, k)| k.as_array().ok())
            .cloned()
            .unwrap_or_default();
        // Kids that have names are fields within it; those that have none are only its widgets.
        let (fields, widgets): (Vec<Object>, Vec<Object>) =
            kids.into_iter().partition(|k| dict_of(doc, k).is_some_and(|d| d.has(b"T")));
        if fields.is_empty() {
            let widgets = if widgets.is_empty() { vec![node.clone()] } else { widgets };
            out.push(Field { name: name.clone(), field: node.clone(), widgets });
        }
        for kid in &fields {
            walk(doc, kid, &name, depth + 1, seen, out);
        }
    }
    let mut out = Vec::new();
    let Some(form) = catalog_part(doc, b"AcroForm") else { return out };
    if let Some(list) =
        form.get(b"Fields").ok().and_then(|f| doc.dereference(f).ok()).and_then(|(_, f)| f.as_array().ok())
    {
        let mut seen = HashSet::new();
        for field in list {
            walk(doc, field, "", 0, &mut seen, &mut out);
        }
    }
    out
}

/// What is written or chosen in a field, as words; nothing where nothing is.
fn value_of(doc: &Document, field: &Dictionary) -> Option<String> {
    let value = doc.dereference(field.get(b"V").ok()?).ok()?.1;
    let said = match value {
        Object::Name(name) if name.as_slice() == b"Off" => return None,
        Object::Array(items) => {
            let each: Vec<String> = items.iter().filter_map(|item| words(doc, Some(item), LONGEST_TEXT)).collect();
            each.join("; ")
        }
        Object::Integer(n) => n.to_string(),
        Object::Real(n) => n.to_string(),
        Object::Boolean(b) => b.to_string(),
        other => words(doc, Some(other), LONGEST_TEXT)?,
    };
    let said = cut(&said, LONGEST_TEXT);
    (!said.is_empty()).then_some(said)
}

/// The page and the place of each annotation that has an object of its own.
fn annotations_placed(
    doc: &Document,
    pages: &Pages,
    stop: &AtomicBool,
) -> Result<HashMap<ObjectId, (ObjectId, Option<Place>)>> {
    Ok(every_annotation(doc, pages, stop)?
        .into_iter()
        .filter_map(|(page, annotation)| {
            let id = annotation.as_reference().ok()?;
            let place = dict_of(doc, &annotation).and_then(|d| pages.place(page, rect_of(doc, d)));
            Some((id, (page, place)))
        })
        .collect())
}

fn forms(doc: &Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    let mut out = Gathered::new(MOST_THINGS);
    let placed = annotations_placed(doc, pages, stop)?;
    for field in form_fields(doc) {
        let Some(dict) = dict_of(doc, &field.field) else { continue };
        out.put(|| {
            // Where the first of its widgets that lies on a page lies.
            let on = field.widgets.iter().find_map(|w| placed.get(&w.as_reference().ok()?));
            Thing {
                name: (!field.name.is_empty()).then(|| field.name.clone()),
                text: value_of(doc, dict),
                page: on.and_then(|(page, _)| pages.numbers.get(page).copied()),
                place: on.and_then(|(_, place)| *place),
                ..Thing::default()
            }
        });
    }
    // A form made in XFA alone, with no fields of the PDF's own, is one thing of no name.
    if out.total == 0 && catalog_part(doc, b"AcroForm").is_some_and(|f| f.has(b"XFA")) {
        out.put(|| Thing { name: Some("XFA".into()), ..Thing::default() });
    }
    Ok(out)
}

/// What an action does, as words: the code of a script, else what kind of
/// action it is with its address or file.
fn action_words(doc: &Document, action: &Dictionary) -> Option<String> {
    if is_script(action) {
        return words(doc, action.get(b"JS").ok(), LONGEST_SCRIPT);
    }
    let kind = String::from_utf8_lossy(name_of(action, b"S")).into_owned();
    let to = words(doc, action.get(b"URI").ok(), LONGEST_TEXT)
        .or_else(|| action.get(b"F").ok().and_then(|f| file_name(doc, f)));
    match to {
        Some(to) => Some(format!("{kind}: {to}")),
        None => (!kind.is_empty()).then_some(kind),
    }
}

/// The scripts of the triggers of an object (`AA`), each where it runs.
fn triggered(doc: &Document, holder: &Dictionary, thing: &Thing, out: &mut Gathered) {
    let Some(triggers) = holder.get(b"AA").ok().and_then(|a| dict_of(doc, a)) else { return };
    for (_, action) in triggers.iter() {
        let Some(action) = dict_of(doc, action) else { continue };
        out.put(|| Thing { text: action_words(doc, action), ..thing.clone() });
    }
}

fn scripts(doc: &Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    let mut out = Gathered::new(MOST_THINGS);
    // By name.
    if let Some(tree) = catalog_part(doc, b"Names").and_then(|n| n.get(b"JavaScript").ok()) {
        let mut pairs = Vec::new();
        name_tree(doc, tree, 0, &mut HashSet::new(), &mut pairs);
        for (name, action) in pairs {
            out.put(|| Thing {
                what: Some(What::ByName),
                name: text_string(&Object::string_literal(name)).map(|n| cut(&n, LONGEST_TEXT)),
                text: dict_of(doc, &action).and_then(|a| action_words(doc, a)),
                ..Thing::default()
            });
        }
    }
    // When the file is opened, where that does something rather than open at a place.
    if let Some(open) = doc.catalog().ok().and_then(|c| c.get(b"OpenAction").ok())
        && does_something(doc, open)
        && let Some(action) = dict_of(doc, open)
    {
        out.put(|| Thing { what: Some(What::Opening), text: action_words(doc, action), ..Thing::default() });
    }
    // When the document is closed, saved or printed.
    if let Ok(catalog) = doc.catalog() {
        triggered(doc, catalog, &Thing { what: Some(What::Document), ..Thing::default() }, &mut out);
    }
    // The pages, and what lies on them: a field by its name.
    let field_names: HashMap<ObjectId, String> = form_fields(doc)
        .into_iter()
        .flat_map(|f| {
            let name = f.name;
            std::iter::once(f.field).chain(f.widgets).filter_map(move |o| Some((o.as_reference().ok()?, name.clone())))
        })
        .collect();
    let mut at_fields: HashSet<ObjectId> = HashSet::new();
    for page in &pages.order {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let Ok(dict) = doc.get_dictionary(*page) else { continue };
        let number = pages.numbers.get(page).copied();
        triggered(doc, dict, &Thing { what: Some(What::OnPage), page: number, ..Thing::default() }, &mut out);
        for annotation in annotations(doc, dict) {
            let Some(held) = dict_of(doc, &annotation) else { continue };
            let place = pages.place(*page, rect_of(doc, held));
            let field = annotation.as_reference().ok().and_then(|id| field_names.get(&id).map(|n| (id, n)));
            let thing = match field {
                Some((id, name)) => {
                    at_fields.insert(id);
                    Thing { what: Some(What::Field), name: Some(name.clone()), page: number, place, ..Thing::default() }
                }
                None => Thing { what: Some(What::AtMarking), page: number, place, ..Thing::default() },
            };
            if let Some(action) = held.get(b"A").ok().and_then(|a| dict_of(doc, a))
                && is_script(action)
            {
                out.put(|| Thing { text: action_words(doc, action), ..thing.clone() });
            }
            triggered(doc, held, &thing, &mut out);
        }
    }
    // The fields that are not themselves drawn on a page: their triggers, by their names.
    for field in form_fields(doc) {
        let Ok(id) = field.field.as_reference() else { continue };
        if at_fields.contains(&id) {
            continue;
        }
        let Some(dict) = dict_of(doc, &field.field) else { continue };
        let thing = Thing { what: Some(What::Field), name: Some(field.name.clone()), ..Thing::default() };
        triggered(doc, dict, &thing, &mut out);
    }
    Ok(out)
}

fn thumbnails(doc: &mut Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    let mut out = Gathered::new(MOST_THUMBNAILS);
    for page in &pages.order {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let thumb = doc.get_dictionary(*page).ok().and_then(|p| p.get(b"Thumb").ok()).cloned();
        let Some(thumb) = thumb else { continue };
        let number = pages.numbers.get(page).copied();
        let wanted = out.wants();
        // Read only for those that are given; reading forgets a mask, which a thumbnail has none of.
        let picture = match thumb.as_reference() {
            Ok(id) if wanted => {
                std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| picture_of(doc, id))).ok().flatten()
            }
            _ => None,
        };
        out.put(|| Thing { page: number, picture, ..Thing::default() });
    }
    Ok(out)
}

/// A date as a PDF writes it (`D:20231201143000+01'00'`) as it is read:
/// `2023-12-01 14:30`; anything else as it is.
pub(super) fn readable_date(said: &str) -> String {
    let digits = said.strip_prefix("D:").unwrap_or(said);
    let all: String = digits.chars().take_while(char::is_ascii_digit).collect();
    if all.len() < 4 || !said.starts_with("D:") {
        return said.to_owned();
    }
    let part = |from: usize| all.get(from..from + 2);
    let mut out = all[..4].to_owned();
    if let Some(month) = part(4) {
        out.push('-');
        out.push_str(month);
        if let Some(day) = part(6) {
            out.push('-');
            out.push_str(day);
            if let (Some(hour), Some(minute)) = (part(8), part(10)) {
                out.push_str(&format!(" {hour}:{minute}"));
            }
        }
    }
    out
}

/// A date of the XMP (`2023-12-01T14:30:00+01:00`) as it is read: `2023-12-01 14:30`.
fn readable_xmp_date(said: &str) -> Option<String> {
    let bytes = said.as_bytes();
    let dated = bytes.len() >= 10
        && bytes[..4].iter().all(u8::is_ascii_digit)
        && bytes[4] == b'-'
        && bytes[7] == b'-'
        && bytes[5..7].iter().chain(&bytes[8..10]).all(u8::is_ascii_digit);
    if !dated {
        return None;
    }
    let day = &said[..10];
    match said.get(10..16) {
        Some(time) if time.starts_with('T') && time.as_bytes()[3] == b':' => Some(format!("{day} {}", &time[1..])),
        _ => Some(day.to_owned()),
    }
}

/// The fields of a description in XMP, each with its value: those written
/// as attributes and those written as elements, a list as its items.
fn xmp_fields(packet: &str) -> Option<Vec<(String, String)>> {
    const RDF: &str = "http://www.w3.org/1999/02/22-rdf-syntax-ns#";
    let parsed = roxmltree::Document::parse_with_options(
        packet,
        roxmltree::ParsingOptions { allow_dtd: false, ..roxmltree::ParsingOptions::default() },
    )
    .ok()?;
    let named = |node: &roxmltree::Node, namespace: Option<&str>, name: &str| -> String {
        match namespace.and_then(|ns| node.lookup_prefix(ns)) {
            Some(prefix) if !prefix.is_empty() => format!("{prefix}:{name}"),
            _ => name.to_owned(),
        }
    };
    let value = |text: &str| -> String {
        let text = text.split_whitespace().collect::<Vec<_>>().join(" ");
        readable_xmp_date(&text).unwrap_or(text)
    };
    // Of the texts themselves: an element says its first text for its own, and it would be said twice.
    let words = |node: &roxmltree::Node| -> String {
        value(
            &node.descendants().filter(roxmltree::Node::is_text).filter_map(|n| n.text()).collect::<Vec<_>>().join(" "),
        )
    };
    let mut out = Vec::new();
    for description in parsed.descendants().filter(|n| n.has_tag_name((RDF, "Description"))) {
        for attribute in description.attributes() {
            if attribute.namespace() == Some(RDF) || attribute.namespace().is_none() {
                continue;
            }
            out.push((named(&description, attribute.namespace(), attribute.name()), value(attribute.value())));
        }
        for field in description.children().filter(roxmltree::Node::is_element) {
            let items: Vec<String> = field
                .descendants()
                .filter(|n| n.has_tag_name((RDF, "li")))
                .map(|li| words(&li))
                .filter(|v| !v.is_empty())
                .collect();
            let said = if items.is_empty() { words(&field) } else { items.join("; ") };
            if !said.is_empty() {
                out.push((named(&field, field.tag_name().namespace(), field.tag_name().name()), said));
            }
        }
    }
    Some(out)
}

fn about(doc: &Document) -> Gathered {
    let mut out = Gathered::new(MOST_THINGS);
    if let Some(info) = doc.trailer.get(b"Info").ok().and_then(|i| dict_of(doc, i)) {
        for (key, value) in info.iter() {
            let Some(said) = words(doc, Some(value), LONGEST_TEXT) else { continue };
            out.put(|| Thing {
                what: Some(What::Information),
                name: Some(String::from_utf8_lossy(key).into_owned()),
                text: Some(readable_date(&said)),
                ..Thing::default()
            });
        }
    }
    let stream = doc
        .catalog()
        .ok()
        .and_then(|c| c.get(b"Metadata").ok())
        .and_then(|m| doc.dereference(m).ok())
        .and_then(|(_, m)| m.as_stream().ok());
    if let Some(stream) = stream {
        let bytes = unpacked_within(stream, LARGEST_READ).unwrap_or_default();
        let packet = xmp_packet(&bytes);
        match packet.as_deref().and_then(xmp_fields) {
            Some(fields) => {
                for (name, said) in fields {
                    out.put(|| Thing {
                        what: Some(What::Xmp),
                        name: Some(name),
                        text: Some(cut(&said, LONGEST_TEXT)),
                        ..Thing::default()
                    });
                }
            }
            // What cannot be read field by field is given as its text.
            None => {
                let text = packet.unwrap_or_else(|| String::from_utf8_lossy(&bytes).into_owned());
                let text = cut(&text, LONGEST_TEXT);
                if !text.is_empty() {
                    out.put(|| Thing { what: Some(What::Xmp), text: Some(text), ..Thing::default() });
                }
            }
        }
    }
    out
}

/// How many objects are followed at the most to weigh what one program left.
const MOST_WEIGHED: usize = 10_000;

/// About how many bytes an object comes to with what it alone refers to:
/// what it holds, and the objects it reaches that are no page, no tree of
/// pages and not the catalogue.
fn weighed(doc: &Document, object: &Object) -> u64 {
    fn references(object: &Object, out: &mut Vec<ObjectId>) {
        match object {
            Object::Reference(id) => out.push(*id),
            Object::Array(items) => items.iter().for_each(|i| references(i, out)),
            Object::Dictionary(dict) => dict.iter().for_each(|(_, v)| references(v, out)),
            Object::Stream(stream) => stream.dict.iter().for_each(|(_, v)| references(v, out)),
            _ => {}
        }
    }
    let mut sum = weight(object);
    let mut waiting = Vec::new();
    references(object, &mut waiting);
    let mut seen = HashSet::new();
    while let Some(id) = waiting.pop() {
        if seen.len() >= MOST_WEIGHED || !seen.insert(id) {
            continue;
        }
        let Some(found) = doc.objects.get(&id) else { continue };
        let kind = found.as_dict().map_or(&b""[..], |d| name_of(d, b"Type"));
        if matches!(kind, b"Page" | b"Pages" | b"Catalog") {
            continue;
        }
        sum += weight(found) + 20;
        references(found, &mut waiting);
    }
    sum
}

fn programs(doc: &Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    /// The `PieceInfo` within an object, as deep as it may stand.
    fn within<'a>(object: &'a Object, depth: usize, out: &mut Vec<&'a Dictionary>) {
        if depth > DEEPEST || out.len() >= MOST_ENTRIES {
            return;
        }
        let dict = match object {
            Object::Dictionary(dict) => dict,
            Object::Stream(stream) => &stream.dict,
            Object::Array(items) => return items.iter().for_each(|i| within(i, depth + 1, out)),
            _ => return,
        };
        for (key, value) in dict.iter() {
            if key.as_slice() == b"PieceInfo" {
                if let Ok(info) = value.as_dict() {
                    out.push(info);
                }
            } else {
                within(value, depth + 1, out);
            }
        }
    }
    let mut found: Vec<(Option<usize>, ObjectId, Vec<u8>, &Object)> = Vec::new();
    for (id, object) in &doc.objects {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let mut infos = Vec::new();
        within(object, 0, &mut infos);
        if let Some(dict) = object.as_dict().ok()
            && let Ok(Object::Reference(info)) = dict.get(b"PieceInfo")
            && let Ok(info) = doc.get_dictionary(*info)
        {
            infos.push(info);
        }
        let page = pages.numbers.get(id).copied();
        for info in infos {
            for (program, data) in info.iter() {
                found.push((page, *id, program.clone(), data));
            }
        }
    }
    // Those of the pages first, in their order, then the rest as they stand in the file.
    found.sort_by_key(|(page, id, _, _)| (page.is_none(), *page, *id));
    let mut out = Gathered::new(MOST_THINGS);
    for (page, _, program, data) in found {
        out.put(|| Thing {
            name: Some(String::from_utf8_lossy(&program).into_owned()),
            bytes: Some(weighed(doc, data)),
            page,
            ..Thing::default()
        });
    }
    Ok(out)
}

/// The content of a page or a form with only its text drawn unseen shown:
/// every other text is taken out, where it was shown and where it moved on
/// to, and so is every picture within the content. Nothing where the
/// content cannot be read whole; with it, whether there was text drawn unseen.
fn only_unseen(content: &[u8]) -> Option<(Vec<u8>, bool)> {
    let (raw, _) = take_inline_images(content)?;
    let operations = Content::decode(&raw).ok()?.operations;
    let (mut mode, mut saved) = (0i64, Vec::new());
    let mut kept = Vec::with_capacity(operations.len());
    let mut any = false;
    for operation in operations {
        let operator = operation.operator.as_str();
        match operator {
            "q" => saved.push(mode),
            "Q" => mode = saved.pop().unwrap_or(mode),
            "Tr" => mode = operation.operands.first().and_then(|m| m.as_i64().ok()).unwrap_or(mode),
            _ => {}
        }
        if operator.starts_with(INLINE) {
            continue;
        }
        if SHOWING.contains(&operator) {
            if mode == UNSEEN {
                any = true;
            } else {
                match operator {
                    "'" => kept.push(Operation::new("T*", vec![])),
                    "\"" => kept.push(Operation::new("T*", vec![])),
                    _ => {}
                }
                continue;
            }
        }
        kept.push(operation);
    }
    let written = Content { operations: kept }.encode().ok()?;
    Some((written, any))
}

/// The words under a scan, page by page: every text but what is drawn
/// unseen is taken out of the content of the pages and the forms, and the
/// pages are then read for their text as the application reads a PDF.
fn unseen(doc: &mut Document, pages: &Pages, stop: &AtomicBool) -> Result<Gathered> {
    // The forms first: a page draws the words of a form it draws.
    let forms: Vec<ObjectId> = doc
        .objects
        .iter()
        .filter(|(_, o)| o.as_stream().is_ok_and(|s| name_of(&s.dict, b"Subtype") == b"Form"))
        .map(|(id, _)| *id)
        .collect();
    let mut forms_unseen: HashSet<ObjectId> = HashSet::new();
    for id in forms {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let Ok(stream) = doc.get_object(id).and_then(Object::as_stream) else { continue };
        let Some((written, any)) = unpacked_within(stream, LARGEST_UNPACKED).and_then(|c| only_unseen(&c)) else {
            continue;
        };
        if any {
            forms_unseen.insert(id);
        }
        if let Ok(stream) = doc.get_object_mut(id).and_then(Object::as_stream_mut) {
            stream.dict.remove(b"Filter");
            stream.dict.remove(b"DecodeParms");
            stream.set_content(written);
        }
    }
    // The pictures are of no use here, and the reading of text would go through them.
    for object in doc.objects.values_mut() {
        if let Object::Stream(stream) = object
            && name_of(&stream.dict, b"Subtype") == b"Image"
        {
            stream.content = Vec::new();
        }
    }
    let mut out = Gathered::new(MOST_THINGS);
    for page in &pages.order {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let Ok(dict) = doc.get_dictionary(*page) else { continue };
        let draws_unseen_form = inherited(doc, dict, b"Resources")
            .and_then(|r| r.as_dict().ok())
            .and_then(|r| r.get(b"XObject").ok())
            .and_then(|x| dict_of(doc, x))
            .is_some_and(|list| list.iter().any(|(_, v)| v.as_reference().is_ok_and(|id| forms_unseen.contains(&id))));
        let Some((written, any)) = decoded_contents(doc, dict).and_then(|c| only_unseen(&c)) else { continue };
        if !any && !draws_unseen_form {
            continue;
        }
        let number = pages.numbers[page];
        if out.wants() {
            let contents = doc.add_object(lopdf::Stream::new(Dictionary::new(), written));
            if let Ok(dict) = doc.get_dictionary_mut(*page) {
                dict.set("Contents", contents);
            }
            let text = page_text(doc, number as u32);
            let text = text.lines().map(str::trim).filter(|l| !l.is_empty()).collect::<Vec<_>>().join("\n");
            out.put(|| Thing { page: Some(number), text: Some(cut(&text, LONGEST_TEXT)), ..Thing::default() });
        } else {
            out.total += 1;
        }
    }
    Ok(out)
}

/// What the PDF at `path` holds of one kind, thing by thing: read here, in
/// the process that asks. The pictures repeated on the pages are shown with
/// the kinds already, and have no things.
pub fn things_here(path: &Path, kind: Kind, stop: &AtomicBool) -> Result<Things> {
    let bytes = std::fs::read(path).context(|| tr!("io-reading", path = path))?;
    let mut doc = without::open(&bytes)?;
    drop(bytes);
    let pages = Pages::of(&doc);
    let gathered = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| match kind {
        Kind::Comments => comments(&doc, &pages, stop),
        Kind::Links => links(&doc, &pages, stop),
        Kind::Bookmarks => bookmarks(&doc, &pages, stop),
        Kind::Attached => attached(&doc, &pages, stop),
        Kind::Forms => forms(&doc, &pages, stop),
        Kind::Scripts => scripts(&doc, &pages, stop),
        Kind::Thumbnails => thumbnails(&mut doc, &pages, stop),
        Kind::About => Ok(about(&doc)),
        Kind::Programs => programs(&doc, &pages, stop),
        Kind::Unseen => unseen(&mut doc, &pages, stop),
        Kind::Repeated => Ok(Gathered::new(0)),
    }))
    .map_err(|_| without::unreadable("the file could not be read to its end"))??;
    Ok(gathered.of(kind))
}

#[cfg(test)]
mod tests;
