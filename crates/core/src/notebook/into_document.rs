//! What comes into the inbox on a phone made a document of the Inbox by the
//! core: what another app shares is kept with no page running, and so the core
//! makes of it the document the page makes of the same (`documentsOf` of
//! `src/lib/notebook/into-documents.ts`, which makes a snippet or a stack of
//! it as `ofShared` and `ofWindow` of `src/lib/notebook/inbox.ts` say, and
//! then a document of that, `documentOf`). What the phone collected with an
//! earlier version and had not sent is made a document the same way, once.
//!
//! The two are held to one another by the cases of `tests/made-documents/`
//! at the root of the sources: each says what came, and the document
//! expected, in a form both sides read out of a project's document
//! (`normal_form` here, and the test beside `into-documents.ts`). A change
//! to either side that the other does not make fails one of the two tests.
//!
//! What is made: in the folder that receives, a document named as the page
//! names it (the subject where words are an address and nothing else, else
//! what the settings say names begin with and the time, in the time of the
//! device); one thing alone is the document's top, several a part each
//! under it (the words first, then each picture); with where it came from
//! (the way, the device, the writer, the app) and when; each picture among
//! the library's files, and each file that is no picture put in Files.
//!
//! A note written in the window of a snippet, or on the phone, is made as
//! the page makes one whose text cannot be read: its words line by line,
//! and its pictures after them. How its words looked (bold, a kind of
//! paragraph) is not kept: the core has no reader of the editor's texts.

use std::collections::{BTreeMap, HashSet};
use std::sync::{Arc, Mutex, PoisonError};

use serde::Deserialize;
use serde_json::{Map, Value};
use time::format_description::well_known::Rfc3339;
use time::{OffsetDateTime, PrimitiveDateTime, UtcOffset};
use yrs::types::xml::XmlOut;
use yrs::{
    Any, Doc, GetString, Map as _, MapPrelim, MapRef, Number, Out, ReadTxn, StateVector, Transact, TransactionMut,
    Xml as _, XmlElementPrelim, XmlFragment as _, XmlFragmentPrelim, XmlFragmentRef, XmlTextPrelim,
};

use super::facts::Facts;
use super::inbox::{HeldFile, Inbox, Kind, Mark};
use super::smaller::{self, Setting as Smaller};
use crate::error::{Error, Result};
use crate::files::figures::Keep;
use crate::files::{self, attachments};
use crate::library::{FileView, Library};
use crate::paths::DataDir;
use crate::projects::{FORM, INBOX, MapInfo, Projects, SAYS_FORM};

/// The id of a document's own element, its top.
pub const TOP: &str = "project";

/// The id that the image of an element has which is made of one, as the page gives it (`imageIdOf`).
fn image_of(element: &str) -> String {
    format!("{element}-image")
}

/// A thing of the inbox, as the page is given it (`InboxItem` of the shell)
/// and as much of it as is made a document here.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Thing {
    /// Its name in the inbox, of which the ids of what is made of it are made.
    pub id: String,
    pub kind: Option<Kind>,
    /// The subject the other app gave; of a note, its name.
    pub title: String,
    /// When it was collected, as the library writes times.
    pub when: String,
    pub text: String,
    /// The files it holds, taken into the store, in their order.
    pub files: Vec<Taken>,
    /// The device it was collected on, where it says one.
    pub device: String,
    /// The app it was shared from, where Android said it.
    pub app: String,
}

/// A file of a thing, taken into the store: the file, what a figure shows of
/// it (none for a file that is no picture), and what it says of itself.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Taken {
    pub file: Stored,
    pub shown: Option<Stored>,
    #[serde(flatten)]
    pub facts: Facts,
}

/// A file of the store, as much as a document says of it.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Stored {
    pub hash: String,
    /// Where it lies in the store.
    pub path: String,
    pub name: String,
    pub alt: String,
    /// Of a copy made to be shown, the file it was made of.
    pub made_from: Option<String>,
}

impl From<&FileView> for Stored {
    fn from(file: &FileView) -> Self {
        Stored {
            hash: file.hash.clone(),
            path: file.path.clone(),
            name: file.name.clone(),
            alt: file.alt.clone(),
            made_from: file.made_from.clone(),
        }
    }
}

/// The time the names of a device are written in.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Zone {
    /// The device's own, as the system says it for each moment.
    Here,
    /// One offset, whatever the moment: for the tests.
    Fixed(UtcOffset),
}

impl Zone {
    /// The offset of this time at a moment.
    fn offset_at(self, at: OffsetDateTime) -> UtcOffset {
        match self {
            Zone::Fixed(offset) => offset,
            Zone::Here => here_offset(at.unix_timestamp()),
        }
    }

    /// A time of this zone, written without one, as the moment it is.
    fn moment_of(self, local: PrimitiveDateTime) -> OffsetDateTime {
        let guess = local.assume_utc();
        let offset = self.offset_at(guess);
        let moment = local.assume_offset(offset);
        // Where the offset of the moment found is another (near a change of the clocks), that one.
        let again = self.offset_at(moment);
        if again == offset { moment } else { local.assume_offset(again) }
    }
}

/// The offset of the device's own time at a moment, as the system says it;
/// none where it says nothing.
#[cfg(unix)]
fn here_offset(at: i64) -> UtcOffset {
    // Narrower than 64 bits only on old 32-bit systems, where a moment past 2038 is told wrong.
    let t = at as libc::time_t;
    // SAFETY: `localtime_r` writes into the `tm` given, and reads the time given; both live through the call.
    let mut tm: libc::tm = unsafe { std::mem::zeroed() };
    let done = unsafe { libc::localtime_r(&t, &mut tm) };
    if done.is_null() {
        return UtcOffset::UTC;
    }
    i32::try_from(tm.tm_gmtoff).ok().and_then(|s| UtcOffset::from_whole_seconds(s).ok()).unwrap_or(UtcOffset::UTC)
}

#[cfg(not(unix))]
fn here_offset(_at: i64) -> UtcOffset {
    UtcOffset::current_local_offset().unwrap_or(UtcOffset::UTC)
}

/// What every document made here is made with: what the page reads of the
/// settings and of the device.
#[derive(Debug, Clone)]
pub struct Making {
    /// What names made of the time begin with (`inboxPrefix`).
    pub prefix: String,
    /// This device's name: among the writer's devices where it has joined a home.
    pub device: String,
    /// The writer's name, as the settings say it, first and last.
    pub writer: String,
    /// The language new texts are given.
    pub language: String,
    /// The writer as the settings say it, the author of a new document: a person of the document's contributors.
    pub author: Option<Map<String, Value>>,
    pub zone: Zone,
}

impl Making {
    /// As the settings of the data folder say, and the device's own time.
    /// `device` tells the name of the device (`sync::device_of`).
    pub fn of(data: &DataDir, settings: &Map<String, Value>, device: fn(&DataDir) -> String) -> Making {
        let said = |key: &str| settings.get(key).and_then(Value::as_str).map(str::trim).unwrap_or("").to_owned();
        let language = Some(said("textLanguage"))
            .filter(|l| !l.is_empty() && l != "system")
            .unwrap_or_else(|| crate::i18n::text_language(&crate::i18n::system_tag()));
        let author = author_of(settings);
        Making {
            prefix: said("inboxPrefix"),
            device: device(data),
            writer: author.as_ref().and_then(|a| a.get("name")).and_then(Value::as_str).unwrap_or("").to_owned(),
            language,
            author,
            zone: Zone::Here,
        }
    }
}

/// The writer as the settings say it, as `authorOf` of the page reads them: their name, first and
/// last, and where it is said their organisation, address and ORCID; none without a name.
fn author_of(settings: &Map<String, Value>) -> Option<Map<String, Value>> {
    let said = |key: &str| settings.get(key).and_then(Value::as_str).map(str::trim).unwrap_or("").to_owned();
    let name =
        [said("firstName"), said("lastName")].into_iter().filter(|p| !p.is_empty()).collect::<Vec<_>>().join(" ");
    if name.is_empty() {
        return None;
    }
    let mut author = Map::new();
    author.insert("name".into(), name.into());
    for (key, as_kept) in [("organization", "affiliation"), ("contactEmail", "email"), ("orcid", "orcid")] {
        let value = said(key);
        if !value.is_empty() {
            author.insert(as_kept.into(), value.into());
        }
    }
    Some(author)
}

/// What was made of a thing.
#[derive(Debug, Clone)]
pub struct Made {
    /// The document's name.
    pub name: String,
    /// When it was collected, which is the document's day.
    pub made: String,
    /// The document, as a whole state of its Yjs document.
    pub state: Vec<u8>,
    /// What the list of documents says of it.
    pub words: usize,
    pub description: String,
    pub pictures: Vec<String>,
    pub maps: Vec<MapInfo>,
    /// The files to be put among the library's, each with where it came
    /// from: the pictures the document shows (from nowhere a file says),
    /// and the files that are no pictures, by their names, for Files.
    pub library: Vec<(String, Option<String>)>,
}

// ---- what is made, as the page makes it ----

/// A block of a text, as much as is made here.
#[derive(Debug, Clone)]
enum Block {
    Paragraph(String),
    Figure { id: String, file: String, extension: String, name: String, alt: String },
}

/// An element as it is made, before it is written.
#[derive(Debug, Clone, Default)]
struct Element {
    id: String,
    name: String,
    blocks: Vec<Block>,
    /// What is said of it: when it was made, whether it was seen, how it first read, where it came from.
    facts: Map<String, Value>,
    /// Its sources, by their place among the document's.
    sources: Vec<usize>,
    children: Vec<Element>,
}

/// A file the document holds, as `files` of a project says it.
#[derive(Debug, Clone)]
struct Held {
    hash: String,
    name: String,
    extension: String,
    made_from: Option<String>,
    source: Option<usize>,
}

/// What is made while a thing is made.
struct Building<'a> {
    making: &'a Making,
    thing: &'a str,
    count: usize,
    names: HashSet<String>,
    sources: Vec<Map<String, Value>>,
    held: Vec<Held>,
    library: Vec<(String, Option<String>)>,
}

impl Building<'_> {
    /// The id of the next element made: the thing's own, then the thing's with a number.
    fn next(&mut self) -> String {
        let n = self.count;
        self.count += 1;
        if n == 0 { self.thing.to_owned() } else { format!("{}-{n}", self.thing) }
    }

    /// The name of a time, free among the names made, as `newName` of the tree gives it.
    fn name_of(&mut self, time: &str) -> String {
        let name = name_for(time, &self.making.prefix, self.making.zone);
        let free = if name.is_empty() || !self.names.contains(&name) {
            name
        } else {
            (2..).map(|n| format!("{name} {n}")).find(|n| !self.names.contains(n)).unwrap_or(name)
        };
        self.names.insert(free.clone());
        free
    }

    /// A name given, else one made of the time.
    fn named(&mut self, given: &str, time: &str) -> String {
        let given = given.trim();
        if given.is_empty() {
            return self.name_of(time);
        }
        self.names.insert(given.to_owned());
        given.to_owned()
    }

    /// A source, the same one where it is the same (`sameSource`): by its place.
    fn source(&mut self, source: Map<String, Value>) -> usize {
        let same = |a: &Map<String, Value>| {
            let field =
                |m: &Map<String, Value>, k: &str| m.get(k).and_then(Value::as_str).unwrap_or("").trim().to_owned();
            if a.get("sort") != source.get("sort") {
                return false;
            }
            match source.get("sort").and_then(Value::as_str) {
                Some("web") => field(a, "url") == field(&source, "url"),
                Some("file") => {
                    a.get("name") == source.get("name")
                        && field(a, "time") == field(&source, "time")
                        && field(a, "locator") == field(&source, "locator")
                }
                _ => false,
            }
        };
        if let Some(at) = self.sources.iter().position(same) {
            return at;
        }
        self.sources.push(source);
        self.sources.len() - 1
    }

    /// What is known of a thing collected now, the way it came given (`aboutOf` of `whence.svelte.ts`).
    fn about(&self, way: &str, more: Map<String, Value>) -> Map<String, Value> {
        let mut about = Map::new();
        about.insert("way".into(), way.into());
        if !self.making.device.trim().is_empty() {
            about.insert("device".into(), self.making.device.trim().into());
        }
        if !self.making.writer.trim().is_empty() {
            about.insert("writer".into(), self.making.writer.trim().into());
        }
        about.extend(more);
        about
    }

    /// Holds a file taken in, and the copy a figure shows of it where that is another, with one source (`holdTaken`).
    fn hold(&mut self, taken: &Taken, source: Option<usize>) {
        let Some(shown) = &taken.shown else { return };
        let mut hold = |file: &Stored, made_from: Option<String>| {
            if !self.held.iter().any(|h| h.hash == file.hash) {
                let (hash, name, extension) = (file.hash.clone(), file.name.clone(), files::ending(&file.path));
                self.held.push(Held { hash, name, extension, made_from, source });
            }
        };
        hold(&taken.file, None);
        if shown.hash != taken.file.hash {
            hold(shown, Some(shown.made_from.clone().unwrap_or_else(|| taken.file.hash.clone())));
        }
    }

    /// A text of words: a paragraph to each line that holds any.
    fn text(&mut self, name: String, made: &str, words: &str, way: &str, sources: Vec<usize>, first: bool) -> Element {
        let lines = plain_lines(words);
        let id = self.next();
        let mut facts = lying(made);
        facts.insert("about".into(), Value::Object(self.about(way, Map::new())));
        if first {
            facts.insert("first".into(), lines.clone().into());
        }
        Element {
            id,
            name,
            blocks: lines.split('\n').map(|l| Block::Paragraph(l.to_owned())).collect(),
            facts,
            sources,
            children: Vec::new(),
        }
    }

    /// A picture: one figure of what it shows (`addImageSnippet`).
    fn picture(&mut self, taken: &Taken, made: &str, way: &str, source: Option<usize>, alt: &str) -> Option<Element> {
        let shown = taken.shown.as_ref()?;
        self.hold(taken, source);
        let id = self.next();
        let name = self.name_of(made);
        let mut facts = lying(made);
        facts.insert("about".into(), Value::Object(self.about(way, about_of_file(&taken.facts))));
        let alt = if alt.trim().is_empty() { shown.alt.clone() } else { alt.trim().to_owned() };
        Some(Element {
            blocks: vec![Block::Figure {
                id: image_of(&id),
                file: shown.hash.clone(),
                extension: files::ending(&shown.path),
                name: shown.name.clone(),
                alt,
            }],
            id,
            name,
            facts,
            sources: source.into_iter().collect(),
            children: Vec::new(),
        })
    }

    /// A stack of what was made of one thing, where it is several; else the one (`inStack`).
    fn in_stack(stack: Option<Element>, mut parts: Vec<Element>) -> Option<Element> {
        match stack {
            Some(mut stack) if parts.len() > 1 => {
                stack.children = parts;
                Some(stack)
            }
            _ => (!parts.is_empty()).then(|| parts.remove(0)),
        }
    }

    /// An empty stack, named as given, else by its time (`addStack`).
    fn stack(&mut self, name: &str, made: &str) -> Element {
        let id = self.next();
        let name = self.named(name, made);
        Element { id, name, facts: lying(made), ..Element::default() }
    }

    /// The file a thing holds that is no picture: put in Files, by its name.
    fn for_files(&mut self, taken: &Taken) {
        self.library.push((taken.file.hash.clone(), Some(taken.file.name.clone())));
    }

    /// Of what another app shared, or the camera of the app took (`ofShared`).
    fn shared(&mut self, thing: &Thing, made: &str, way: &str) -> Option<Element> {
        let words = plain_lines(&thing.text);
        let address = if thing.files.is_empty() { address_alone(&thing.text) } else { None };
        let subject = thing.title.trim().to_owned();
        let images: Vec<&Taken> = thing.files.iter().filter(|f| f.shown.is_some()).collect();
        for taken in thing.files.iter().filter(|f| f.shown.is_none()) {
            self.for_files(taken);
        }
        let count = usize::from(!words.is_empty()) + images.len();
        if count == 0 {
            return None;
        }
        let stack = (count > 1).then(|| self.stack("", made));
        let mut parts = Vec::new();
        if let Some(address) = address {
            let mut source = Map::new();
            source.insert("sort".into(), "web".into());
            source.insert("url".into(), address.clone().into());
            // A title that is none is not said (`plain`).
            if !subject.is_empty() {
                source.insert("title".into(), subject.clone().into());
            }
            source.insert("read".into(), made.into());
            let source = self.source(source);
            let id_name = self.named(&subject, made);
            parts.push(self.text(id_name, made, &address, "shared", vec![source], true));
        } else if !words.is_empty() {
            let name = self.name_of(made);
            parts.push(self.text(name, made, &thing.text, "shared", Vec::new(), true));
        }
        for taken in images {
            let source = self.source(file_source(taken));
            let when = made_of_file(&taken.facts, made, self.making.zone);
            parts.extend(self.picture(taken, &when, way, Some(source), ""));
        }
        Self::in_stack(stack, parts)
    }

    /// Of a note, as the page makes one whose text cannot be read: its
    /// words a text, its pictures after them, none with a source (`ofWindow`).
    fn note(&mut self, thing: &Thing, made: &str) -> Option<Element> {
        let words = !plain_lines(&thing.text).is_empty();
        let images: Vec<&Taken> = thing.files.iter().filter(|f| f.shown.is_some()).collect();
        for taken in thing.files.iter().filter(|f| f.shown.is_none()) {
            self.for_files(taken);
        }
        let count = usize::from(words) + images.len();
        if count == 0 {
            return None;
        }
        let stack = (count > 1).then(|| self.stack(&thing.title, made));
        // The name written in the window is the stack's where there is one, else the one part's.
        let name = if stack.is_some() { "" } else { thing.title.as_str() };
        let mut parts = Vec::new();
        if words {
            let named = self.named(name, made);
            parts.push(self.text(named, made, &thing.text, "window", Vec::new(), false));
        }
        for taken in images {
            let Some(shown) = taken.shown.as_ref() else { continue };
            self.hold(taken, None);
            let id = self.next();
            let named = self.named(name, made);
            let mut facts = lying(made);
            facts.insert("about".into(), Value::Object(self.about("window", about_of_file(&taken.facts))));
            parts.push(Element {
                blocks: vec![Block::Figure {
                    id: image_of(&id),
                    file: shown.hash.clone(),
                    extension: files::ending(&shown.path),
                    name: shown.name.clone(),
                    alt: String::new(),
                }],
                id,
                name: named,
                facts,
                sources: Vec::new(),
                children: Vec::new(),
            });
        }
        Self::in_stack(stack, parts)
    }
}

/// What every element made of the inbox is made with: when, and not looked at.
fn lying(made: &str) -> Map<String, Value> {
    let mut facts = Map::new();
    facts.insert("made".into(), made.into());
    facts.insert("seen".into(), false.into());
    facts
}

/// What the core read of an image taken in as a file, as what is known of it keeps it (`aboutOfFile`).
fn about_of_file(facts: &Facts) -> Map<String, Value> {
    let mut about = Map::new();
    if let Some(camera) = &facts.camera {
        let mut said = Map::new();
        for (key, value) in [("make", &camera.make), ("model", &camera.model)] {
            if let Some(value) = value.as_deref().filter(|v| !v.is_empty()) {
                said.insert(key.into(), value.into());
            }
        }
        if !said.is_empty() {
            about.insert("camera".into(), Value::Object(said));
        }
    }
    if let Some(pixels) = facts.pixels {
        let mut said = Map::new();
        said.insert("width".into(), pixels.width.into());
        said.insert("height".into(), pixels.height.into());
        about.insert("pixels".into(), Value::Object(said));
    }
    if let Some(turned) = facts.turned {
        about.insert("turned".into(), turned.into());
    }
    about
}

/// The source a file taken in is: itself, as it says of itself (`fileSourceOf`).
fn file_source(taken: &Taken) -> Map<String, Value> {
    let mut source = Map::new();
    source.insert("sort".into(), "file".into());
    source.insert("name".into(), taken.file.name.clone().into());
    if let Some(time) = taken.facts.time.as_deref().filter(|t| !t.is_empty()) {
        source.insert("time".into(), time.into());
    }
    if let Some(at) = taken.facts.taken.as_deref().filter(|t| !t.is_empty()) {
        source.insert("taken".into(), at.into());
    }
    if let Some(place) = &taken.facts.place
        && place.lat.is_finite()
        && place.lon.is_finite()
    {
        let mut said = Map::new();
        said.insert("lat".into(), place.lat.into());
        said.insert("lon".into(), place.lon.into());
        source.insert("place".into(), Value::Object(said));
    }
    source
}

/// Words as a text keeps them as they first read: a line to each paragraph, none empty (`plainLines`).
pub fn plain_lines(text: &str) -> String {
    text.split('\n')
        .map(|l| l.strip_suffix('\r').unwrap_or(l).trim())
        .filter(|l| !l.is_empty())
        .collect::<Vec<_>>()
        .join("\n")
}

/// The address that words are, where they are an address of the web and nothing else (`addressAlone`).
pub fn address_alone(text: &str) -> Option<String> {
    let address = text.trim();
    if address.is_empty() || address.chars().any(char::is_whitespace) {
        return None;
    }
    let (scheme, rest) = address.split_once(':')?;
    if !scheme.eq_ignore_ascii_case("http") && !scheme.eq_ignore_ascii_case("https") {
        return None;
    }
    let host = rest.trim_start_matches(['/', '\\']).split(['/', '?', '#', '\\']).next().unwrap_or("");
    let host = host.rsplit('@').next().unwrap_or("");
    let host = host.split(':').next().unwrap_or("");
    (!host.is_empty()).then(|| address.to_owned())
}

/// A moment as the page writes one (`toISOString`): to the thousandth of a second, in UTC.
fn iso(at: OffsetDateTime) -> String {
    let at = at.to_offset(UtcOffset::UTC);
    format!(
        "{:04}-{:02}-{:02}T{:02}:{:02}:{:02}.{:03}Z",
        at.year(),
        u8::from(at.month()),
        at.day(),
        at.hour(),
        at.minute(),
        at.second(),
        at.millisecond()
    )
}

/// A time as text read as the page's `Date` reads it: with its zone as that
/// moment, without one (as a photograph says when it was taken) as a time of
/// the device; none where it is no time.
fn moment(text: &str, zone: Zone) -> Option<OffsetDateTime> {
    let text = text.trim();
    if text.is_empty() {
        return None;
    }
    if let Ok(at) = OffsetDateTime::parse(text, &Rfc3339) {
        return Some(at);
    }
    let local = time::macros::format_description!("[year]-[month]-[day]T[hour]:[minute]:[second]");
    let local_ms = time::macros::format_description!("[year]-[month]-[day]T[hour]:[minute]:[second].[subsecond]");
    let local_short = time::macros::format_description!("[year]-[month]-[day]T[hour]:[minute]");
    for format in [local, local_ms, local_short] {
        if let Ok(at) = PrimitiveDateTime::parse(text, &format) {
            return Some(zone.moment_of(at));
        }
    }
    // A day alone is the start of that day in UTC, as `Date` reads it.
    let day = time::macros::format_description!("[year]-[month]-[day]");
    time::Date::parse(text, &day).ok().map(|d| d.midnight().assume_utc())
}

/// When a thing was collected, as an element keeps its time; where it says no time that can be read, `fallback` (`madeOf`).
fn made_of(when: &str, fallback: OffsetDateTime, zone: Zone) -> String {
    iso(moment(when, zone).unwrap_or(fallback))
}

/// When a photograph was taken, where it says so; else `fallback`, when it was collected (`madeOfFile`).
fn made_of_file(facts: &Facts, fallback: &str, zone: Zone) -> String {
    facts.taken.as_deref().and_then(|t| moment(t, zone)).map_or_else(|| fallback.to_owned(), iso)
}

/// The name of a time: what names begin with, a space, and the time in the
/// device's time to the second (`nameFor`).
pub fn name_for(time: &str, prefix: &str, zone: Zone) -> String {
    let begins = prefix.split_whitespace().collect::<Vec<_>>().join(" ");
    let Some(at) = moment(time, zone) else { return begins };
    let at = at.to_offset(zone.offset_at(at));
    let stamp = format!(
        "{:04}-{:02}-{:02} {:02}:{:02}:{:02}",
        at.year(),
        u8::from(at.month()),
        at.day(),
        at.hour(),
        at.minute(),
        at.second()
    );
    if begins.is_empty() { stamp } else { format!("{begins} {stamp}") }
}

/// Makes the document of one thing of the inbox, as the page makes it;
/// none where nothing in it makes anything (no words, no picture), or it
/// is of a kind that does not come on a phone. `now` is when it is made,
/// the time of a thing that says none.
pub fn make(thing: &Thing, making: &Making, now: OffsetDateTime) -> Option<Made> {
    let made = made_of(&thing.when, now, making.zone);
    let mut building = Building {
        making,
        thing: &thing.id,
        count: 0,
        names: HashSet::new(),
        sources: Vec::new(),
        held: Vec::new(),
        library: Vec::new(),
    };
    let top = match thing.kind? {
        Kind::Shared => building.shared(thing, &made, "shared"),
        Kind::Camera => building.shared(thing, &made, "camera"),
        Kind::Note => building.note(thing, &made),
        _ => return None,
    };
    let Some(mut top) = top else {
        // Nothing made: what is no picture still goes to Files.
        return (!building.library.is_empty()).then(|| Made {
            name: String::new(),
            made,
            state: Vec::new(),
            words: 0,
            description: String::new(),
            pictures: Vec::new(),
            maps: Vec::new(),
            library: building.library,
        });
    };
    // Collected on another device, or shared from an app: what is known of each made of it says so (`addKnown`).
    let mut known = Map::new();
    if !thing.device.trim().is_empty() {
        known.insert("device".into(), thing.device.trim().into());
    }
    if !thing.app.trim().is_empty() {
        known.insert("app".into(), thing.app.trim().into());
    }
    if !known.is_empty() {
        add_known(&mut top, &known);
    }
    // Pictures go among the library's with where they came from: a file says nowhere.
    let mut library: Vec<(String, Option<String>)> = building.held.iter().map(|h| (h.hash.clone(), None)).collect();
    library.extend(building.library.iter().cloned());
    let name = top.name.clone();
    // The day it was collected is the document's day, as its top says it: of a photograph alone, when it was taken.
    let made = top.facts.get("made").and_then(Value::as_str).map_or(made, str::to_owned);
    let (words, description, pictures, maps) = summary(&top);
    let state = write(&top, &building.sources, &building.held, making, now);
    Some(Made { name, made, state, words, description, pictures, maps, library })
}

/// Adds what is known to what each element says of where it came from, at every depth.
fn add_known(element: &mut Element, known: &Map<String, Value>) {
    let mut about = element.facts.get("about").and_then(Value::as_object).cloned().unwrap_or_default();
    about.extend(known.clone());
    element.facts.insert("about".into(), Value::Object(about));
    for child in &mut element.children {
        add_known(child, known);
    }
}

/// What the list of documents says of a document made of `top`: its words,
/// its first words, the pictures it shows, the trees under its top.
fn summary(top: &Element) -> (usize, String, Vec<String>, Vec<MapInfo>) {
    fn visit(e: &Element, words: &mut usize, pictures: &mut Vec<String>) -> usize {
        for block in &e.blocks {
            match block {
                Block::Paragraph(text) => *words += text.split_whitespace().count(),
                Block::Figure { file, .. } => {
                    if !pictures.contains(file) {
                        pictures.push(file.clone());
                    }
                }
            }
        }
        1 + e.children.iter().map(|c| visit(c, words, pictures)).sum::<usize>()
    }
    let (mut words, mut pictures) = (0, Vec::new());
    visit(top, &mut words, &mut pictures);
    let description = top
        .blocks
        .iter()
        .filter_map(|b| match b {
            Block::Paragraph(text) => Some(text.as_str()),
            Block::Figure { .. } => None,
        })
        .collect::<Vec<_>>()
        .join(" ")
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
        .chars()
        .take(300)
        .collect();
    let maps = top
        .children
        .iter()
        .map(|c| {
            let (mut w, mut p) = (0, Vec::new());
            MapInfo { id: c.id.clone(), name: c.name.clone(), elements: visit(c, &mut w, &mut p) }
        })
        .collect();
    (words, description, pictures, maps)
}

// ---- the document written ----

/// The keys of an element the top of a document takes from the one element it is made of (`TOP_TAKES`).
const TOP_TAKES: [&str; 7] = ["about", "made", "status", "when", "document", "heldType", "timeline"];

/// A value of JSON as Yjs keeps it: a number a number, as the page's are.
fn any_of(value: &Value) -> Any {
    match value {
        Value::Null => Any::Null,
        Value::Bool(b) => Any::Bool(*b),
        Value::Number(n) => match n.as_i64() {
            Some(i) => Any::Number(Number::Int(i)),
            None => Any::Number(Number::Float(n.as_f64().unwrap_or(0.0))),
        },
        Value::String(s) => Any::from(s.as_str()),
        Value::Array(list) => Any::Array(list.iter().map(any_of).collect::<Vec<_>>().into()),
        Value::Object(map) => Any::Map(Arc::new(map.iter().map(|(k, v)| (k.clone(), any_of(v))).collect())),
    }
}

/// An id as the page makes one: twelve letters and digits.
fn new_id() -> String {
    const LETTERS: &[u8] = b"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    let bytes = uuid::Uuid::new_v4().into_bytes();
    let more = uuid::Uuid::new_v4().into_bytes();
    bytes.iter().chain(more.iter()).take(12).map(|b| LETTERS[usize::from(*b) % LETTERS.len()] as char).collect()
}

/// The keys of `n` elements in their order, as `generateNKeysBetween(null, null, n)` gives them.
fn orders(n: usize) -> Vec<String> {
    const DIGITS: &[u8] = b"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    let mut out = Vec::with_capacity(n);
    let mut head = b'a';
    let mut digits = vec![0usize];
    for _ in 0..n {
        out.push(std::iter::once(head as char).chain(digits.iter().map(|d| DIGITS[*d] as char)).collect());
        // The next integer: carried, and one digit longer where it runs over.
        let mut at = digits.len();
        loop {
            if at == 0 {
                head += 1;
                digits = vec![0; digits.len() + 1];
                break;
            }
            at -= 1;
            digits[at] += 1;
            if digits[at] < DIGITS.len() {
                break;
            }
            digits[at] = 0;
        }
    }
    out
}

/// Writes the name of an element into its place: one `title` with the words.
fn write_name(txn: &mut TransactionMut, node: &MapRef, name: &str) {
    let title: XmlFragmentRef = node.insert(txn, "title", XmlFragmentPrelim::default());
    let line = title.push_back(txn, XmlElementPrelim::empty("title"));
    if !name.is_empty() {
        line.push_back(txn, XmlTextPrelim::new(name));
    }
}

/// Writes the text of an element, as the editors write its blocks.
fn write_body(txn: &mut TransactionMut, node: &MapRef, blocks: &[Block]) {
    let body: XmlFragmentRef = node.insert(txn, "body", XmlFragmentPrelim::default());
    for block in blocks {
        match block {
            Block::Paragraph(words) => {
                let p = body.push_back(txn, XmlElementPrelim::empty("paragraph"));
                p.insert_attribute(txn, "kind", Any::from("text"));
                p.insert_attribute(txn, "indent", Any::Number(Number::Int(0)));
                if !words.is_empty() {
                    p.push_back(txn, XmlTextPrelim::new(words.as_str()));
                }
            }
            Block::Figure { id, file, extension, name, alt } => {
                let f = body.push_back(txn, XmlElementPrelim::empty("figure"));
                // The width of a figure whose picture's size is not given (`widthFor`).
                let width = if extension == "svg" { 60 } else { 100 };
                for (key, value) in [
                    ("id", Any::from(id.as_str())),
                    ("file", Any::from(file.as_str())),
                    ("extension", Any::from(extension.as_str())),
                    ("name", Any::from(name.as_str())),
                    ("alt", Any::from(alt.as_str())),
                    ("width", Any::Number(Number::Int(width))),
                    ("align", Any::from("")),
                    ("flow", Any::from("")),
                ] {
                    f.insert_attribute(txn, key, value);
                }
            }
        }
    }
}

/// Writes the document: its top the element made, what stood under it under
/// the top, with the sources and the files they show.
fn write(
    top: &Element,
    sources: &[Map<String, Value>],
    held: &[Held],
    making: &Making,
    now: OffsetDateTime,
) -> Vec<u8> {
    let doc = Doc::new();
    let nodes = doc.get_or_insert_map("nodes");
    let sources_map = doc.get_or_insert_map("sources");
    let files_map = doc.get_or_insert_map("files");
    let form = doc.get_or_insert_map(SAYS_FORM);
    let meta = doc.get_or_insert_map("meta");
    {
        let mut txn = doc.transact_mut();
        // The version of its format, and that nothing in it is of an earlier version (`LABELS_AS` of `migrate.ts`).
        form.insert(&mut txn, FORM.to_string(), true);
        meta.insert(&mut txn, "labelsAs", true);
        let ids: Vec<String> = sources.iter().map(|_| new_id()).collect();
        for (source, id) in sources.iter().zip(&ids) {
            let mut kept = source.clone();
            kept.insert("id".into(), id.clone().into());
            sources_map.insert(&mut txn, id.as_str(), any_of(&Value::Object(kept)));
        }
        let taken = Value::String(crate::written::times::now());
        for file in held {
            let mut kept = Map::new();
            kept.insert("name".into(), file.name.clone().into());
            kept.insert("extension".into(), file.extension.clone().into());
            if let Some(from) = &file.made_from {
                kept.insert("madeFrom".into(), from.clone().into());
            }
            kept.insert("taken".into(), taken.clone());
            kept.insert("source".into(), file.source.map_or(Value::Null, |s| ids[s].clone().into()));
            files_map.insert(&mut txn, file.hash.as_str(), any_of(&Value::Object(kept)));
        }
        let source_ids =
            |e: &Element| -> Vec<Value> { e.sources.iter().map(|s| Value::from(ids[*s].clone())).collect() };

        // The top: what the element is, of what a top takes, and the language and author of a document begun now.
        let n: MapRef = nodes.insert(&mut txn, TOP, MapPrelim::default());
        n.insert(&mut txn, "parent", Any::Null);
        n.insert(&mut txn, "order", Any::from("a0"));
        write_name(&mut txn, &n, &top.name);
        write_body(&mut txn, &n, &top.blocks);
        for key in TOP_TAKES {
            if let Some(value) = top.facts.get(key).filter(|v| !v.is_null()) {
                n.insert(&mut txn, key, any_of(value));
            }
        }
        let mut document = Map::new();
        document.insert("language".into(), making.language.clone().into());
        if let Some(author) = &making.author {
            let mut author = author.clone();
            author.insert("role".into(), "author".into());
            document.insert("contributors".into(), Value::Array(vec![Value::Object(author)]));
        }
        n.insert(&mut txn, "document", any_of(&Value::Object(document)));
        let top_sources = source_ids(top);
        if !top_sources.is_empty() {
            n.insert(&mut txn, "sources", any_of(&Value::Array(top_sources)));
        }

        fn under(
            txn: &mut TransactionMut,
            nodes: &MapRef,
            parent: &str,
            children: &[Element],
            source_ids: &dyn Fn(&Element) -> Vec<Value>,
        ) {
            for (child, order) in children.iter().zip(orders(children.len())) {
                let id = new_id();
                let n: MapRef = nodes.insert(txn, id.as_str(), MapPrelim::default());
                n.insert(txn, "parent", Any::from(parent));
                n.insert(txn, "order", Any::from(order.as_str()));
                write_name(txn, &n, &child.name);
                write_body(txn, &n, &child.blocks);
                for (key, value) in &child.facts {
                    if !value.is_null() {
                        n.insert(txn, key.as_str(), any_of(value));
                    }
                }
                let sources = source_ids(child);
                if !sources.is_empty() {
                    n.insert(txn, "sources", any_of(&Value::Array(sources)));
                }
                under(txn, nodes, &id, &child.children, source_ids);
            }
        }
        under(&mut txn, &nodes, TOP, &top.children, &source_ids);
    }
    let _ = now;
    doc.transact().encode_state_as_update_v1(&StateVector::default())
}

// ---- a document read in the form the cases are written in ----

/// A document as the cases of `tests/made-documents/` say it, read out of
/// its Yjs document: the name and the text of each element, what is said
/// of it, its sources, and what stands under it in its order; and the files
/// the document holds, each with its source. Ids and what is made anew each
/// time (an element's id, a source's, when a file was held) are left out.
/// The test beside `src/lib/notebook/into-documents.ts` reads the page's the same way.
pub fn normal_form(state: &[u8]) -> Result<Value> {
    use yrs::updates::decoder::Decode;
    let doc = Doc::new();
    {
        let update = yrs::Update::decode_v1(state).map_err(|e| Error::invalid(e.to_string()))?;
        doc.transact_mut().apply_update(update).map_err(|e| Error::invalid(e.to_string()))?;
    }
    let txn = doc.transact();
    let json = |out: Option<Out>| -> Value {
        match out {
            Some(Out::Any(any)) => serde_json::to_value(&any).unwrap_or(Value::Null),
            _ => Value::Null,
        }
    };
    let sources: BTreeMap<String, Value> = match txn.get_map("sources") {
        Some(map) => map
            .iter(&txn)
            .map(|(id, value)| {
                let mut value = json(Some(value));
                if let Some(o) = value.as_object_mut() {
                    o.remove("id");
                }
                (id.to_owned(), value)
            })
            .collect(),
        None => BTreeMap::new(),
    };
    let source_of = |id: &Value| id.as_str().and_then(|id| sources.get(id)).cloned().unwrap_or(Value::Null);
    let Some(nodes) = txn.get_map("nodes") else { return Err(Error::invalid("no elements")) };
    let mut children: BTreeMap<String, Vec<(String, String)>> = BTreeMap::new();
    for (id, value) in nodes.iter(&txn) {
        let Out::YMap(n) = value else { continue };
        let parent = json(n.get(&txn, "parent"));
        let order = json(n.get(&txn, "order"));
        if let Some(parent) = parent.as_str() {
            children
                .entry(parent.to_owned())
                .or_default()
                .push((order.as_str().unwrap_or("").to_owned(), id.to_owned()));
        }
    }
    for list in children.values_mut() {
        list.sort();
    }
    fn element<T: ReadTxn>(
        txn: &T,
        nodes: &MapRef,
        id: &str,
        children: &BTreeMap<String, Vec<(String, String)>>,
        source_of: &dyn Fn(&Value) -> Value,
    ) -> Value {
        let Some(Out::YMap(n)) = nodes.get(txn, id) else { return Value::Null };
        let mut facts = Map::new();
        let mut out = Map::new();
        for (key, value) in n.iter(txn) {
            match key {
                "parent" | "order" => {}
                "title" => {
                    let text = match value {
                        Out::YXmlFragment(f) => f.get_string(txn),
                        _ => String::new(),
                    };
                    out.insert("name".into(), strip_tags(&text).into());
                }
                "body" => {
                    let blocks = match value {
                        Out::YXmlFragment(f) => blocks_of(txn, &f),
                        _ => Vec::new(),
                    };
                    out.insert("text".into(), Value::Array(blocks));
                }
                "sources" => {
                    let ids = match value {
                        Out::Any(any) => serde_json::to_value(&any).unwrap_or(Value::Null),
                        _ => Value::Null,
                    };
                    let list = ids.as_array().map(|l| l.iter().map(source_of).collect()).unwrap_or_default();
                    out.insert("sources".into(), Value::Array(list));
                }
                _ => {
                    let value = match value {
                        Out::Any(any) => serde_json::to_value(&any).unwrap_or(Value::Null),
                        _ => Value::String("(shared type)".into()),
                    };
                    facts.insert(key.to_owned(), value);
                }
            }
        }
        out.insert("facts".into(), Value::Object(facts));
        let under = children
            .get(id)
            .map(|list| list.iter().map(|(_, c)| element(txn, nodes, c, children, source_of)).collect())
            .unwrap_or_default();
        out.insert("children".into(), Value::Array(under));
        out.entry("sources").or_insert_with(|| Value::Array(Vec::new()));
        Value::Object(out)
    }
    let top = element(&txn, &nodes, TOP, &children, &source_of);
    let mut files = Map::new();
    if let Some(map) = txn.get_map("files") {
        for (hash, value) in map.iter(&txn) {
            let mut value = json(Some(value));
            if let Some(o) = value.as_object_mut() {
                o.remove("taken");
                let source = o.remove("source").unwrap_or(Value::Null);
                o.insert("source".into(), source_of(&source));
            }
            files.insert(hash.to_owned(), value);
        }
    }
    let mut out = Map::new();
    out.insert("top".into(), top);
    out.insert("files".into(), Value::Object(files));
    Ok(Value::Object(out))
}

/// The words of an element's name as `get_string` gives them, without the element they are in.
fn strip_tags(xml: &str) -> String {
    let mut out = String::new();
    let mut inside = false;
    for c in xml.chars() {
        match c {
            '<' => inside = true,
            '>' => inside = false,
            c if !inside => out.push(c),
            _ => {}
        }
    }
    out
}

/// The blocks of a text in the form of the cases: a paragraph by its kind,
/// its indent and its words; a figure by what it says.
fn blocks_of<T: ReadTxn>(txn: &T, fragment: &XmlFragmentRef) -> Vec<Value> {
    let mut out = Vec::new();
    for i in 0..fragment.len(txn) {
        let Some(XmlOut::Element(el)) = fragment.get(txn, i) else { continue };
        let mut block = Map::new();
        let attributes: BTreeMap<String, Value> = el
            .attributes(txn)
            .map(|(k, v)| {
                let value = match v {
                    Out::Any(any) => serde_json::to_value(&any).unwrap_or(Value::Null),
                    other => Value::String(other.to_string(txn)),
                };
                (k.to_owned(), value)
            })
            .collect();
        block.insert("block".into(), el.tag().to_string().into());
        block.insert("attributes".into(), serde_json::to_value(attributes).unwrap_or(Value::Null));
        if el.tag().as_ref() == "paragraph" {
            block.insert("words".into(), strip_tags(&el.get_string(txn)).into());
        }
        out.push(Value::Object(block));
    }
    out
}

// ---- what lies in the inbox, made documents on the device ----

/// The files a thing of the inbox holds, taken into the store as the
/// notebook's, each with what it says of itself, read from where it lies,
/// and under the name the thing gives it; its own time only where
/// `time_said`. A file the store has already is that file. One that is not
/// there or is refused is left out, and the rest go on; where the store
/// cannot keep one, as where the disk is full, that is the answer, so that
/// the thing stays in the inbox with all it holds. Where `smaller` is given, a
/// photograph is stored made smaller, and what it said of itself is read
/// from it first (`smaller::take_in`). Each with the file a figure shows of
/// it, as `keep` says (none for a file that is no picture).
pub fn take_files(
    library: &Mutex<Library>,
    inbox: &Inbox,
    id: &str,
    held: &[HeldFile],
    time_said: bool,
    smaller: Option<Smaller>,
    keep: Keep,
) -> Result<Vec<(FileView, Option<FileView>, Facts)>> {
    let lock = || library.lock().unwrap_or_else(PoisonError::into_inner);
    let dir = lock().dir().to_owned();
    let mut taken = Vec::new();
    let mut facts = Vec::new();
    for file in held {
        let stored = match inbox.file_of(id, &file.hash) {
            Ok(path) => match smaller::take_in(&dir, &path, &file.name, smaller) {
                Err(error) if error.kind() == "io" => return Err(error),
                stored => stored,
            },
            Err(error) => Err(error),
        };
        match stored {
            Ok((stored, said)) => {
                // What it said where it was collected, before it was made smaller there; its size as it is kept.
                let said = match &file.facts {
                    Some(given) => Facts { pixels: said.pixels, ..given.clone() },
                    None => said,
                };
                facts.push(said);
                taken.push(files::Taken { stored, folders: Vec::new(), origin: file.name.clone() });
            }
            Err(error) => {
                tracing::warn!(%error, id, hash = file.hash, "a file of a thing in the inbox could not be taken in")
            }
        }
    }
    let mut library = lock();
    library.notebook_take(&taken)?;
    let mut out = Vec::with_capacity(taken.len());
    for (t, facts) in taken.iter().zip(facts) {
        let Some(hash) = attachments::hash_of_path(&t.stored) else { continue };
        let Some(file) = library.file_view(hash) else { continue };
        let shown = library.notebook_shown_as(hash, keep).unwrap_or_else(|error| {
            tracing::warn!(%error, hash, "what a figure shows of a file of the inbox could not be made");
            None
        });
        let time = if time_said { facts.time.clone() } else { None };
        out.push((file, shown, Facts { time, ..facts }));
    }
    Ok(out)
}

/// The folder that receives what comes from outside: the one the settings
/// chose (`inboxReceives`), while it is there and in the Inbox; else the
/// Inbox itself (`receiving` of `src/lib/projects/changes/inbox.ts`).
pub fn receiving(projects: &Projects, settings: &Map<String, Value>) -> String {
    let chosen = settings.get("inboxReceives").and_then(Value::as_str).unwrap_or("").to_owned();
    if chosen.is_empty() {
        return INBOX.to_owned();
    }
    let folders = projects.folders().unwrap_or_default();
    let parent_of = |id: &str| folders.iter().find(|f| f.id == id).map(|f| f.parent.clone());
    let mut at = Some(chosen.clone());
    for _ in 0..=folders.len() {
        match at {
            Some(ref id) if id == INBOX => return chosen,
            Some(ref id) => match parent_of(id) {
                Some(parent) => at = parent,
                None => return INBOX.to_owned(),
            },
            None => return INBOX.to_owned(),
        }
    }
    INBOX.to_owned()
}

/// What came of making a document of a thing of the inbox.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Came {
    /// A document, by its id.
    Document(String),
    /// Nothing to make a document of; the thing is gone from the inbox all the same.
    Nothing,
    /// Of a kind that is not made a document on a device: left where it is.
    Left,
}

/// Makes a document of one thing of the inbox, as the page makes it, in the
/// folder that receives; puts its pictures among the library's files and
/// what is no picture in Files; and takes it out of the inbox. A thing
/// whose files could not be kept, or whose pictures could not be put among
/// the library's, is not made a document and stays, for the next time. `device` tells the name of the
/// device, which the synchronization knows (`sync::device_of`).
pub fn take_in(
    data: &DataDir,
    inbox: &Inbox,
    projects: &Projects,
    library: &Mutex<Library>,
    id: &str,
    zone: Zone,
    device: fn(&DataDir) -> String,
) -> Result<Came> {
    let (collected, _picture) = inbox.read(id)?;
    let settings = crate::settings::load(&data.settings_file()).unwrap_or_default();
    let (time_said, smaller) = match collected.kind {
        Kind::Note => (true, None),
        Kind::Shared | Kind::Camera => (false, Smaller::of_settings(&settings)),
        _ => return Ok(Came::Left),
    };
    let keep = Keep::of_settings(&settings);
    let files = take_files(library, inbox, id, &collected.files, time_said, smaller, keep)?;
    let thing = Thing {
        id: id.to_owned(),
        kind: Some(collected.kind),
        title: collected.title.clone(),
        when: collected.when.clone(),
        text: collected.text.clone(),
        files: files
            .iter()
            .map(|(file, shown, facts)| Taken {
                file: file.into(),
                shown: shown.as_ref().map(Stored::from),
                facts: facts.clone(),
            })
            .collect(),
        device: collected.device.clone(),
        app: collected.app.clone(),
    };
    let making = Making { zone, ..Making::of(data, &settings, device) };
    let Some(made) = make(&thing, &making, OffsetDateTime::now_utc()) else {
        inbox.remove(id)?;
        return Ok(Came::Nothing);
    };
    {
        let mut library = library.lock().unwrap_or_else(PoisonError::into_inner);
        for (hash, origin) in &made.library {
            if let Err(error) = library.to_library(hash, origin.as_deref()) {
                // A picture the document shows must be there; a file for Files is said, and the rest go on.
                if origin.is_none() {
                    return Err(error);
                }
                tracing::warn!(%error, hash, "a file of a thing of the inbox could not be put in Files");
            }
        }
    }
    if made.state.is_empty() {
        inbox.remove(id)?;
        return Ok(Came::Nothing);
    }
    let folder = receiving(projects, &settings);
    let made_id = uuid::Uuid::new_v4().to_string();
    projects.create_from_with(&made_id, &made.name, &made.state, |info| {
        info.folder = Some(folder);
        info.words = made.words;
        info.description = made.description.clone();
        info.pictures = made.pictures.clone();
        info.maps = made.maps.clone();
    })?;
    projects.date(&made_id, &made.made)?;
    inbox.remove(id)?;
    tracing::info!(thing = id, document = %made_id, "a thing of the inbox made a document");
    Ok(Came::Document(made_id))
}

/// Takes out of the inbox what the app that collects sent through the
/// inbox of the home before it held the Inbox (`Mark::Sent`): the computers
/// have it; and what the writer withdrew there. Gives the things it had written into the home and not sent
/// (`Mark::Entered`), which stay, and are to be taken out of the home.
pub fn clear_sent(inbox: &Inbox) -> Vec<String> {
    let mut entered = Vec::new();
    for id in inbox.ids() {
        // Withdrawn by the writer: gone, and out of the home where it was written there.
        if inbox.marked(&id, Mark::Withdrawn) {
            if inbox.marked(&id, Mark::Entered) {
                entered.push(id.clone());
            }
            if let Err(error) = inbox.remove(&id) {
                tracing::warn!(%error, id, "a thing withdrawn could not be taken out of the inbox");
            }
        } else if inbox.marked(&id, Mark::Sent) {
            match inbox.remove(&id) {
                Ok(()) => tracing::info!(id, "a thing an earlier version sent is taken out of the inbox"),
                Err(error) => tracing::warn!(%error, id, "a thing sent before could not be taken out of the inbox"),
            }
        } else if inbox.marked(&id, Mark::Entered) {
            entered.push(id);
        }
    }
    entered
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::Path;

    /// The cases the page's test reads too, at the root of the sources.
    fn cases() -> Vec<(String, std::path::PathBuf)> {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../tests/made-documents");
        let mut out: Vec<(String, std::path::PathBuf)> = std::fs::read_dir(&root)
            .expect("the cases are there")
            .filter_map(|e| e.ok())
            .filter(|e| e.path().is_dir())
            .map(|e| (e.file_name().to_string_lossy().into_owned(), e.path()))
            .collect();
        out.sort();
        out
    }

    #[test]
    fn each_case_is_made_as_the_page_makes_it() {
        let cases = cases();
        assert!(cases.len() > 5);
        for (name, dir) in cases {
            let read = |file: &str| -> Value {
                serde_json::from_str(&std::fs::read_to_string(dir.join(file)).unwrap()).unwrap()
            };
            let thing: Thing = serde_json::from_value(read("thing.json")).unwrap();
            let said = read("making.json");
            let text = |key: &str| said.get(key).and_then(Value::as_str).unwrap_or("").to_owned();
            let offset = time::macros::format_description!("[offset_hour sign:mandatory]:[offset_minute]");
            let making = Making {
                prefix: text("prefix"),
                device: text("device"),
                writer: text("writer"),
                language: text("language"),
                author: said.get("author").and_then(Value::as_object).cloned(),
                zone: Zone::Fixed(UtcOffset::parse(&text("zone"), &offset).unwrap()),
            };
            let made = make(&thing, &making, OffsetDateTime::UNIX_EPOCH);
            let mut library: Vec<Value> = made
                .as_ref()
                .map(|m| m.library.iter().map(|(h, o)| serde_json::json!([h, o])).collect())
                .unwrap_or_default();
            library.sort_by_key(|v| v.to_string());
            let document = made.as_ref().filter(|m| !m.state.is_empty());
            if let Some(document) = document {
                assert_eq!(
                    crate::projects::whole::form(&document.state),
                    FORM,
                    "it says its form, as every document does"
                );
            }
            let got = serde_json::json!({
                "name": document.map(|m| m.name.clone()),
                "made": document.map(|m| m.made.clone()),
                "library": library,
                "document": document.map(|m| normal_form(&m.state).unwrap()),
            });
            assert_eq!(got, read("expected.json"), "the case {name}: {}", serde_json::to_string_pretty(&got).unwrap());
        }
    }

    #[test]
    fn the_keys_of_elements_follow_one_another_as_the_page_makes_them() {
        let keys = orders(64);
        assert_eq!(&keys[..3], ["a0", "a1", "a2"]);
        assert_eq!(keys[10], "aA");
        assert_eq!(keys[61], "az");
        assert_eq!(keys[62], "b00");
        assert_eq!(keys[63], "b01");
        assert!(keys.windows(2).all(|w| w[0] < w[1]));
    }

    #[test]
    fn a_name_of_a_time_is_in_the_time_of_the_device() {
        let plus_one = Zone::Fixed(UtcOffset::from_hms(1, 0, 0).unwrap());
        assert_eq!(name_for("2026-12-11T12:00:00Z", "Clip", plus_one), "Clip 2026-12-11 13:00:00");
        assert_eq!(name_for("2026-12-11T08:59:00", "", plus_one), "2026-12-11 08:59:00");
        assert_eq!(name_for("nothing", " Clip  of ", plus_one), "Clip of");
    }

    #[test]
    fn a_time_without_a_zone_is_one_of_the_device_and_is_written_in_utc() {
        let plus_one = Zone::Fixed(UtcOffset::from_hms(1, 0, 0).unwrap());
        let facts = Facts { taken: Some("2026-12-11T08:59:00".into()), ..Facts::default() };
        assert_eq!(made_of_file(&facts, "x", plus_one), "2026-12-11T07:59:00.000Z");
        assert_eq!(made_of("2026-12-11T12:00:00Z", OffsetDateTime::UNIX_EPOCH, plus_one), "2026-12-11T12:00:00.000Z");
        assert_eq!(made_of("", OffsetDateTime::UNIX_EPOCH, plus_one), "1970-01-01T00:00:00.000Z");
    }

    #[test]
    fn words_are_an_address_only_where_they_are_one_of_the_web_and_nothing_else() {
        assert_eq!(address_alone(" https://example.org/owls ").as_deref(), Some("https://example.org/owls"));
        assert_eq!(address_alone("http://a").as_deref(), Some("http://a"));
        for not in ["owls", "https://", "ftp://example.org", "see https://example.org", "mailto:a@b"] {
            assert_eq!(address_alone(not), None, "{not}");
        }
    }

    #[test]
    fn a_thing_whose_file_the_store_cannot_keep_stays_in_the_inbox_and_is_no_document() {
        use crate::notebook::shared::{Shared, SharedFile, put};
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::at(tmp.path().join("data"));
        let (inbox, projects) = (Inbox::new(&data), Projects::new(&data));
        let library = Mutex::new(Library::open(&data).unwrap());
        let from = data.notebook().join("sharing");
        std::fs::create_dir_all(&from).unwrap();
        std::fs::write(from.join("0"), b"%PDF-1.4 a letter").unwrap();
        let files = vec![SharedFile { at: "0".into(), name: "Letter.pdf".into() }];
        let shared = Shared { text: "Words".into(), subject: String::new(), files, app: String::new() };
        let id = put(&inbox, shared, &from).unwrap().id;
        let take = || take_in(&data, &inbox, &projects, &library, &id, Zone::Here, |_| String::new());

        // Something else lies where the store keeps its files: nothing can be written there, as on a full disk.
        let store = data.attachments();
        let _ = std::fs::remove_dir(&store);
        std::fs::create_dir_all(store.parent().unwrap()).unwrap();
        std::fs::write(&store, b"").unwrap();
        assert!(take().is_err());
        assert_eq!(inbox.ids(), vec![id.clone()]);
        assert!(projects.list().unwrap().is_empty());

        std::fs::remove_file(&store).unwrap();
        assert!(matches!(take().unwrap(), Came::Document(_)));
        assert!(inbox.ids().is_empty());
    }
}
