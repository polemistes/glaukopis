//! What another app shared on a phone, written straight into the notebook's
//! document where no page runs to take it from the inbox (stage 5 of
//! `docs/plans/snippets-and-stacks.md`, *A thing shared is kept silently*).
//! The writer is left in the app they shared from; nothing of Glaukopis
//! opens, and what was shared is in Snippets at once, and goes to the
//! writer's other devices at the next round.
//!
//! The snippets are made as the page makes them of a thing of the kind
//! `shared` (`ofShared` in `src/lib/notebook/inbox.ts`), in the shape the
//! model reads (`src/lib/notebook/model/notebook.svelte.ts`), and a test of
//! the interface reads what this wrote through the model and finds them as
//! the model would have made them (`src/lib/phone/keeping.test.ts`, of the
//! document `keeping.fixture.json` that the test here writes):
//!
//! - words that are an address and nothing else, with no file beside them,
//!   are a text snippet of the address, named by the subject, with the page
//!   as its source; any other words a text snippet of their lines, named by
//!   the time, with no source; each keeps how it first read (`first`);
//! - each picture an image snippet of the copy a figure shows of it, with
//!   the file as its source, timed and named by when the photograph was
//!   taken where it says;
//! - several are one stack, named by the time, in the order above;
//! - each lies in the box that receives, not looked at, with what is known
//!   of it (`about`): the way it came, the device, the writer's name, the
//!   app it was shared from, and of a picture its camera, size and turning;
//! - the files are held by the notebook, with their sources.
//!
//! The document is read from its state and its log, and what is made is
//! appended to the log as changes, as the application appends its own: the
//! form of Snippets said first, in a change of its own, where it is not said.

use std::collections::{BTreeSet, HashMap, HashSet};
use std::sync::Arc;

use yrs::updates::decoder::Decode;
use yrs::{
    Any, ArrayPrelim, Doc, Map, MapPrelim, MapRef, Out, ReadTxn, StateVector, Transact, TransactionMut, Update,
    WriteTxn, Xml, XmlElementPrelim, XmlFragment, XmlFragmentPrelim, XmlTextPrelim,
};

use super::Notebook;
use super::facts::Facts;
use crate::error::{Error, Result};
use crate::history::now_ms;
use crate::sync::whole;
use crate::tr;

/// The form of the texts a document of Snippets is of (`SNIPPETS_FORM` of the model).
pub const SNIPPETS_FORM: u32 = 3;

/// The box every notebook has, which receives where no other is said to.
const FIRST_BOX: &str = "first";

/// A file of the store, as the notebook names it.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Stored {
    pub hash: String,
    pub name: String,
    /// Of a copy made to be shown, the file it was made from.
    pub made_from: Option<String>,
    /// What the picture is said to show.
    pub alt: String,
}

/// A picture that was shared, as the store took it in: the file, the copy a
/// figure shows of it (itself, or one made to be shown), and what the file
/// said of itself where it lay.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Picture {
    pub file: Stored,
    pub shown: Stored,
    pub facts: Facts,
}

/// What was shared, and when.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Thing {
    /// The words, as they were handed over.
    pub text: String,
    /// The subject the other app gave.
    pub subject: String,
    /// When it was shared, in milliseconds since 1970.
    pub when: i64,
    /// The pictures, in their order.
    pub pictures: Vec<Picture>,
}

/// Where and by whom it was collected, as the phone knows it.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Whence {
    /// The device: its name among the writer's devices, else its model.
    pub device: String,
    /// The writer's name, as the settings have it; never the email.
    pub writer: String,
    /// The app it was shared from, where Android says it.
    pub app: String,
}

/// What was made of a thing: the snippet, or the stack of several; the
/// snippets in their order; the files the notebook now holds for them.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Made {
    pub unit: String,
    pub snippets: Vec<String>,
    pub files: Vec<String>,
}

/// The time of the device: a moment as the clock on the wall says it, and back.
pub trait Clock {
    /// The parts of a moment in the device's time: year, month, day, hour, minute, second.
    fn local(&self, ms: i64) -> [i64; 6];
    /// The moment a time of the device's (of no zone) stands for, in milliseconds since 1970.
    fn moment(&self, parts: [i64; 6]) -> i64;
}

/// The device's own time, as the system has it.
pub struct DeviceClock;

/// Days from 1970-01-01 of a day of the calendar (Howard Hinnant's).
fn days_from_civil(y: i64, m: i64, d: i64) -> i64 {
    let y = if m <= 2 { y - 1 } else { y };
    let era = if y >= 0 { y } else { y - 399 } / 400;
    let yoe = y - era * 400;
    let doy = (153 * (if m > 2 { m - 3 } else { m + 9 }) + 2) / 5 + d - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146097 + doe - 719468
}

/// The day of the calendar of days from 1970-01-01.
fn civil_from_days(z: i64) -> (i64, i64, i64) {
    let z = z + 719468;
    let era = if z >= 0 { z } else { z - 146096 } / 146097;
    let doe = z - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    (if m <= 2 { y + 1 } else { y }, m, d)
}

/// The parts of a moment in Coordinated Universal Time.
fn utc_parts(ms: i64) -> [i64; 6] {
    let secs = ms.div_euclid(1000);
    let (y, m, d) = civil_from_days(secs.div_euclid(86_400));
    let in_day = secs.rem_euclid(86_400);
    [y, m, d, in_day / 3600, in_day % 3600 / 60, in_day % 60]
}

/// The moment of parts in Coordinated Universal Time.
fn utc_moment(p: [i64; 6]) -> i64 {
    (days_from_civil(p[0], p[1], p[2]) * 86_400 + p[3] * 3600 + p[4] * 60 + p[5]) * 1000
}

/// Coordinated Universal Time, for the tests: the same wherever they run.
pub struct Utc;

impl Clock for Utc {
    fn local(&self, ms: i64) -> [i64; 6] {
        utc_parts(ms)
    }
    fn moment(&self, parts: [i64; 6]) -> i64 {
        utc_moment(parts)
    }
}

#[cfg(unix)]
impl Clock for DeviceClock {
    fn local(&self, ms: i64) -> [i64; 6] {
        let secs = ms.div_euclid(1000) as libc::time_t;
        // SAFETY: both are ours; `localtime_r` writes the parts into the second, and reads the zone the system is set to.
        let mut tm: libc::tm = unsafe { std::mem::zeroed() };
        let done = unsafe { libc::localtime_r(&secs, &mut tm) };
        if done.is_null() {
            return utc_parts(ms);
        }
        [
            i64::from(tm.tm_year) + 1900,
            i64::from(tm.tm_mon) + 1,
            i64::from(tm.tm_mday),
            i64::from(tm.tm_hour),
            i64::from(tm.tm_min),
            i64::from(tm.tm_sec),
        ]
    }
    fn moment(&self, p: [i64; 6]) -> i64 {
        // SAFETY: the parts are ours, and `mktime` reads them as a time of the zone the system is set to, its summer time worked out (`tm_isdst` -1).
        let mut tm: libc::tm = unsafe { std::mem::zeroed() };
        tm.tm_year = (p[0] - 1900) as libc::c_int;
        tm.tm_mon = (p[1] - 1) as libc::c_int;
        tm.tm_mday = p[2] as libc::c_int;
        tm.tm_hour = p[3] as libc::c_int;
        tm.tm_min = p[4] as libc::c_int;
        tm.tm_sec = p[5] as libc::c_int;
        tm.tm_isdst = -1;
        let secs = unsafe { libc::mktime(&mut tm) };
        // `time_t` is of 32 bits on some phones.
        #[allow(clippy::useless_conversion)]
        let secs = i64::from(secs);
        if secs == -1 { utc_moment(p) } else { secs * 1000 }
    }
}

/// Elsewhere than on a phone or a Unix the door never runs: the time is Coordinated Universal Time.
#[cfg(not(unix))]
impl Clock for DeviceClock {
    fn local(&self, ms: i64) -> [i64; 6] {
        utc_parts(ms)
    }
    fn moment(&self, parts: [i64; 6]) -> i64 {
        utc_moment(parts)
    }
}

/// A moment as the model keeps a time: `2026-11-25T14:32:07.123Z`.
pub fn iso(ms: i64) -> String {
    let p = utc_parts(ms);
    format!("{:04}-{:02}-{:02}T{:02}:{:02}:{:02}.{:03}Z", p[0], p[1], p[2], p[3], p[4], p[5], ms.rem_euclid(1000))
}

/// A moment as a file's record keeps when it was taken: to the second.
fn iso_seconds(ms: i64) -> String {
    let p = utc_parts(ms);
    format!("{:04}-{:02}-{:02}T{:02}:{:02}:{:02}Z", p[0], p[1], p[2], p[3], p[4], p[5])
}

/// The parts of a time a photograph says it was taken, `2026-11-15T14:03:22`, of no zone.
fn taken_parts(taken: &str) -> Option<[i64; 6]> {
    let b = taken.as_bytes();
    if b.len() < 19 || b[4] != b'-' || b[7] != b'-' || b[10] != b'T' || b[13] != b':' || b[16] != b':' {
        return None;
    }
    let n = |from: usize, to: usize| taken.get(from..to)?.parse::<i64>().ok();
    let parts = [n(0, 4)?, n(5, 7)?, n(8, 10)?, n(11, 13)?, n(14, 16)?, n(17, 19)?];
    let fine =
        (1..=12).contains(&parts[1]) && (1..=31).contains(&parts[2]) && parts[3] < 24 && parts[4] < 60 && parts[5] < 60;
    fine.then_some(parts)
}

/// A name of a time, as the model makes one: what names begin with, a space, and the time of the device to the second.
pub fn name_for(clock: &dyn Clock, ms: i64, prefix: &str) -> String {
    let p = clock.local(ms);
    let stamp = format!("{:04}-{:02}-{:02} {:02}:{:02}:{:02}", p[0], p[1], p[2], p[3], p[4], p[5]);
    let begins = prefix.split_whitespace().collect::<Vec<_>>().join(" ");
    if begins.is_empty() { stamp } else { format!("{begins} {stamp}") }
}

/// Words as a text snippet keeps them as they first read: a line to each paragraph, none empty.
fn plain_lines(text: &str) -> String {
    text.split('\n').map(str::trim).filter(|l| !l.is_empty()).collect::<Vec<_>>().join("\n")
}

/// The address words are, where they are an address and nothing else, of
/// the web, as the page reads one (`addressAlone`); none where they are
/// anything else.
fn address_alone(text: &str) -> Option<&str> {
    let address = text.trim();
    if address.is_empty() || address.chars().any(char::is_whitespace) {
        return None;
    }
    let lower = address.to_ascii_lowercase();
    let rest = lower.strip_prefix("https://").or_else(|| lower.strip_prefix("http://"))?;
    let host = rest.split(['/', '?', '#']).next().unwrap_or("");
    let host = host.rsplit('@').next().unwrap_or("");
    let name = host.split(':').next().unwrap_or("");
    (!name.is_empty()).then_some(address)
}

/// The ending of a name, in small letters, without its dot; none where it has none.
fn ending(name: &str) -> String {
    let base = name.rsplit(['/', '\\']).next().unwrap_or(name);
    match base.rfind('.') {
        Some(dot) if dot > 0 => base[dot + 1..].to_lowercase(),
        _ => String::new(),
    }
}

/// The digits of the keys that order what lies in a stack (the library `fractional-indexing`).
const DIGITS: &[u8] = b"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/// The keys of `n` things laid in an empty stack, as `generateNKeysBetween(null, null, n)` gives them: `a0`, `a1` …
fn order_keys(n: usize) -> Vec<String> {
    let mut keys = Vec::with_capacity(n);
    let mut key = b"a0".to_vec();
    for _ in 0..n {
        keys.push(String::from_utf8(key.clone()).unwrap_or_default());
        // The integer part made one greater: its digits from the last, and the head one up when they are all spent.
        let mut i = key.len() - 1;
        loop {
            let at = DIGITS.iter().position(|d| *d == key[i]).unwrap_or(0);
            if at + 1 < DIGITS.len() {
                key[i] = DIGITS[at + 1];
                break;
            }
            key[i] = b'0';
            if i == 1 {
                key[0] += 1;
                key.push(b'0');
                break;
            }
            i -= 1;
        }
    }
    keys
}

/// Makes the ids of what is made.
pub trait Ids {
    fn next(&mut self) -> String;
}

/// Ids as the page makes them: twelve letters and digits at random.
pub struct RandomIds;

impl Ids for RandomIds {
    fn next(&mut self) -> String {
        let bytes = uuid::Uuid::new_v4().into_bytes();
        bytes[..12].iter().map(|b| DIGITS[usize::from(*b) % 62] as char).collect()
    }
}

/// A string of the document, where it is one.
fn string(out: Option<Out>) -> Option<String> {
    match out {
        Some(Out::Any(Any::String(s))) => Some(s.to_string()),
        _ => None,
    }
}

/// A field of a plain record of the document, as a string; empty where it is none.
fn field(record: &HashMap<String, Any>, key: &str) -> String {
    match record.get(key) {
        Some(Any::String(s)) => s.to_string(),
        _ => String::new(),
    }
}

/// A plain record, made of what is given, those that are empty left out (as `plain` of the model).
fn record(fields: Vec<(&str, Any)>) -> Any {
    let map: HashMap<String, Any> = fields
        .into_iter()
        .filter(|(_, v)| !matches!(v, Any::Null | Any::Undefined) && !matches!(v, Any::String(s) if s.is_empty()))
        .map(|(k, v)| (k.to_owned(), v))
        .collect();
    Any::Map(Arc::new(map))
}

fn text(s: &str) -> Any {
    Any::String(s.into())
}

fn int(n: i64) -> Any {
    Any::Number(yrs::Number::Int(n))
}

/// What the document says, read before anything is made.
struct Read {
    prefix: String,
    receiving: String,
    names: HashSet<String>,
    /// The sources there are, by id, as plain records.
    sources: Vec<(String, HashMap<String, Any>)>,
    /// The files the notebook holds, as plain records.
    files: HashMap<String, HashMap<String, Any>>,
    formed: bool,
}

fn read(doc: &Doc) -> Read {
    let txn = doc.transact();
    let mut out = Read {
        prefix: String::new(),
        receiving: FIRST_BOX.to_owned(),
        names: HashSet::new(),
        sources: Vec::new(),
        files: HashMap::new(),
        formed: false,
    };
    if let Some(settings) = txn.get_map("settings") {
        out.prefix = string(settings.get(&txn, "prefix")).unwrap_or_default();
    }
    if let Some(form) = txn.get_map("form") {
        out.formed = form.keys(&txn).any(|key| key.parse::<u32>().is_ok_and(|n| n >= SNIPPETS_FORM));
    }
    // The box that receives: the one marked so, the first of them in their order, else the first box.
    if let Some(boxes) = txn.get_map("boxes") {
        let mut marked: Vec<(String, String)> = boxes
            .iter(&txn)
            .filter(|(id, _)| *id != FIRST_BOX)
            .filter_map(|(id, value)| match value {
                Out::YMap(b) if matches!(b.get(&txn, "receives"), Some(Out::Any(Any::Bool(true)))) => {
                    Some((string(b.get(&txn, "order")).unwrap_or_default(), id.to_owned()))
                }
                _ => None,
            })
            .collect();
        marked.sort();
        if let Some((_, id)) = marked.into_iter().next() {
            out.receiving = id;
        }
    }
    for part in ["notes", "stacks"] {
        if let Some(map) = txn.get_map(part) {
            for (_, value) in map.iter(&txn) {
                if let Out::YMap(m) = value
                    && let Some(name) = string(m.get(&txn, "name"))
                {
                    out.names.insert(name);
                }
            }
        }
    }
    if let Some(sources) = txn.get_map("sources") {
        for (id, value) in sources.iter(&txn) {
            if let Out::Any(Any::Map(fields)) = value {
                out.sources.push((id.to_owned(), (*fields).clone()));
            }
        }
    }
    if let Some(files) = txn.get_map("files") {
        for (hash, value) in files.iter(&txn) {
            if let Out::Any(Any::Map(fields)) = value {
                out.files.insert(hash.to_owned(), (*fields).clone());
            }
        }
    }
    out
}

/// What is made of a thing, in one change of the document.
struct Making<'a> {
    clock: &'a dyn Clock,
    ids: &'a mut dyn Ids,
    read: Read,
    /// The names given in this change, which the next is told apart from.
    naming: HashSet<String>,
    whence: &'a Whence,
    /// When the thing was collected, as the model keeps a time.
    made: i64,
    files: BTreeSet<String>,
}

impl Making<'_> {
    /// A name of a time, numbered ` 2`, ` 3` after it where a snippet or a stack has it already.
    fn new_name(&mut self, ms: i64) -> String {
        let name = name_for(self.clock, ms, &self.read.prefix);
        let taken = |n: &str| self.read.names.contains(n) || self.naming.contains(n);
        let free = if !taken(&name) {
            name
        } else {
            let mut n = 2;
            while taken(&format!("{name} {n}")) {
                n += 1;
            }
            format!("{name} {n}")
        };
        self.naming.insert(free.clone());
        free
    }

    /// What is known of a snippet collected now: the way, the device, the writer, the app, and more.
    fn about(&self, more: Vec<(&str, Any)>) -> Any {
        let mut fields = vec![("way", text("shared"))];
        if !self.whence.device.trim().is_empty() {
            fields.push(("device", text(self.whence.device.trim())));
        }
        if !self.whence.writer.trim().is_empty() {
            fields.push(("writer", text(self.whence.writer.trim())));
        }
        if !self.whence.app.trim().is_empty() {
            fields.push(("app", text(self.whence.app.trim())));
        }
        fields.extend(more);
        record(fields)
    }

    /// A source: the one there that is the same (as `sameSource` of the model), else a new one.
    fn source(&mut self, txn: &mut TransactionMut, fields: Vec<(&str, Any)>) -> String {
        let Any::Map(given) = record(fields) else { return String::new() };
        let sort = field(&given, "sort");
        let same = |there: &HashMap<String, Any>| {
            if field(there, "sort") != sort {
                return false;
            }
            match sort.as_str() {
                "web" => field(there, "url").trim() == field(&given, "url").trim(),
                "file" => {
                    field(there, "name") == field(&given, "name")
                        && field(there, "time").trim() == field(&given, "time").trim()
                        && field(there, "locator").trim() == field(&given, "locator").trim()
                }
                _ => false,
            }
        };
        if let Some((id, _)) = self.read.sources.iter().find(|(_, there)| same(there)) {
            return id.clone();
        }
        let id = self.ids.next();
        let mut kept = (*given).clone();
        kept.insert("id".into(), text(&id));
        let sources = txn.get_or_insert_map("sources");
        sources.insert(txn, id.as_str(), Any::Map(Arc::new(kept.clone())));
        self.read.sources.push((id.clone(), kept));
        id
    }

    /// Holds a file in the notebook with its source, as `holdFile` of the model.
    fn hold(&mut self, txn: &mut TransactionMut, file: &Stored, made_from: Option<&str>, source: &str) {
        let before = self.read.files.get(&file.hash).cloned().unwrap_or_default();
        let taken = Some(field(&before, "taken")).filter(|t| !t.is_empty()).unwrap_or_else(|| iso_seconds(self.made));
        let mut fields = vec![
            ("name", text(&file.name)),
            ("extension", text(&ending(&file.name))),
            ("source", text(source)),
            ("taken", text(&taken)),
        ];
        let made_from =
            made_from.map(str::to_owned).or_else(|| Some(field(&before, "madeFrom")).filter(|m| !m.is_empty()));
        if let Some(from) = made_from {
            fields.push(("madeFrom", text(&from)));
        }
        if let Some(read) = before.get("text").cloned() {
            fields.push(("text", read));
        }
        let kept = record(fields);
        let Any::Map(kept_fields) = &kept else { return };
        self.read.files.insert(file.hash.clone(), (**kept_fields).clone());
        txn.get_or_insert_map("files").insert(txn, file.hash.as_str(), kept);
        self.files.insert(file.hash.clone());
    }

    /// A snippet of the new shape, of its kind, made with what every snippet is made with; gives its id and its map.
    fn snippet(
        &mut self,
        txn: &mut TransactionMut,
        kind: &str,
        made: i64,
        name: Option<&str>,
        sources: &[String],
        about: Any,
    ) -> (String, MapRef) {
        let id = self.ids.next();
        let name = match name.map(str::trim).filter(|n| !n.is_empty()) {
            Some(given) => {
                self.naming.insert(given.to_owned());
                given.to_owned()
            }
            None => self.new_name(made),
        };
        let notes = txn.get_or_insert_map("notes");
        let n = notes.insert(txn, id.as_str(), MapPrelim::default());
        n.insert(txn, "kind", kind);
        n.insert(txn, "made", iso(made));
        n.insert(txn, "name", name);
        n.insert(txn, "went", ArrayPrelim::default());
        n.insert(txn, "tags", MapPrelim::default());
        if self.read.receiving != FIRST_BOX {
            n.insert(txn, "box", self.read.receiving.as_str());
        }
        n.insert(txn, "seen", false);
        if !sources.is_empty() {
            n.insert(txn, "sources", Any::Array(sources.iter().map(|s| text(s)).collect::<Vec<_>>().into()));
        }
        n.insert(txn, "about", about);
        (id, n)
    }

    /// A text snippet of words, a paragraph to each line, keeping how they first read.
    fn text_snippet(
        &mut self,
        txn: &mut TransactionMut,
        words: &str,
        name: Option<&str>,
        sources: &[String],
    ) -> Option<String> {
        let first = plain_lines(words);
        if first.is_empty() {
            return None;
        }
        let about = self.about(Vec::new());
        let (id, n) = self.snippet(txn, "text", self.made, name, sources, about);
        n.insert(txn, "first", first.as_str());
        let body = n.insert(txn, "body", XmlFragmentPrelim::default());
        for line in first.split('\n') {
            let paragraph = body.push_back(txn, XmlElementPrelim::empty("paragraph"));
            paragraph.insert_attribute(txn, "kind", "text");
            paragraph.insert_attribute(txn, "indent", int(0));
            paragraph.push_back(txn, XmlTextPrelim::new(line));
        }
        Some(id)
    }

    /// An image snippet of a picture, the file its source, timed by when the photograph was taken where it says.
    fn image_snippet(&mut self, txn: &mut TransactionMut, picture: &Picture) -> String {
        let facts = &picture.facts;
        let taken = facts.taken.as_deref().and_then(taken_parts).map(|p| self.clock.moment(p));
        let mut source = vec![("sort", text("file")), ("name", text(&picture.file.name))];
        if let Some(time) = &facts.time {
            source.push(("time", text(time)));
        }
        if let Some(said) = &facts.taken {
            source.push(("taken", text(said)));
        }
        if let Some(place) = facts.place {
            source.push((
                "place",
                record(vec![("lat", Any::Number(place.lat.into())), ("lon", Any::Number(place.lon.into()))]),
            ));
        }
        let source = self.source(txn, source);
        self.hold(txn, &picture.file, None, &source);
        if picture.shown.hash != picture.file.hash {
            let from = picture.shown.made_from.clone().unwrap_or_else(|| picture.file.hash.clone());
            self.hold(txn, &picture.shown, Some(&from), &source);
        }
        let mut more = Vec::new();
        if let Some(camera) = &facts.camera {
            let parts: Vec<(&str, Any)> = [("make", &camera.make), ("model", &camera.model)]
                .into_iter()
                .filter_map(|(k, v)| v.as_deref().filter(|v| !v.is_empty()).map(|v| (k, text(v))))
                .collect();
            if !parts.is_empty() {
                more.push(("camera", record(parts)));
            }
        }
        if let Some(pixels) = facts.pixels
            && pixels.width > 0
            && pixels.height > 0
        {
            more.push((
                "pixels",
                record(vec![("width", int(i64::from(pixels.width))), ("height", int(i64::from(pixels.height)))]),
            ));
        }
        if let Some(turned) = facts.turned.filter(|t| (1..=8).contains(t)) {
            more.push(("turned", int(i64::from(turned))));
        }
        let about = self.about(more);
        let (id, n) = self.snippet(txn, "image", taken.unwrap_or(self.made), None, &[source], about);
        let shown = &picture.shown;
        let mut image =
            vec![("hash", text(&shown.hash)), ("extension", text(&ending(&shown.name))), ("name", text(&shown.name))];
        if !shown.alt.trim().is_empty() {
            image.push(("alt", text(shown.alt.trim())));
        }
        n.insert(txn, "image", record(image));
        id
    }
}

/// The changes since `before` of a document, as an update.
fn since(doc: &Doc, before: &StateVector) -> Vec<u8> {
    doc.transact().encode_state_as_update_v1(before)
}

/// Writes what was shared into the notebook's document as snippets, with
/// the device's time and ids at random (see the module). Gives what was
/// made; none where the thing held nothing to make a snippet of.
pub fn keep(notebook: &Notebook, thing: &Thing, whence: &Whence) -> Result<Option<Made>> {
    keep_with(notebook, thing, whence, &DeviceClock, &mut RandomIds, Doc::new())
}

/// `keep`, with the clock, the ids and the document (of a client id of its own) given, for the tests.
pub fn keep_with(
    notebook: &Notebook,
    thing: &Thing,
    whence: &Whence,
    clock: &dyn Clock,
    ids: &mut dyn Ids,
    doc: Doc,
) -> Result<Option<Made>> {
    let words = plain_lines(&thing.text);
    if words.is_empty() && thing.pictures.is_empty() {
        return Ok(None);
    }
    if let Some(whole) = whole::read(notebook.dir())? {
        let update = Update::decode_v1(&whole)
            .map_err(|e| Error::invalid(tr!("core-sync-not-a-change", why = e.to_string())))?;
        doc.transact_mut().apply_update(update).map_err(|e| Error::invalid(e.to_string()))?;
    }
    let read = read(&doc);
    // The form of Snippets, said first, in a change of its own.
    if !read.formed {
        let before = doc.transact().state_vector();
        {
            let mut txn = doc.transact_mut();
            let form = txn.get_or_insert_map("form");
            form.insert(&mut txn, SNIPPETS_FORM.to_string(), true);
        }
        notebook.append(&since(&doc, &before), now_ms())?;
    }
    let before = doc.transact().state_vector();
    let mut making =
        Making { clock, ids, read, naming: HashSet::new(), whence, made: thing.when, files: BTreeSet::new() };
    let made = {
        let mut txn = doc.transact_mut();
        let txn = &mut txn;
        let address = if thing.pictures.is_empty() { address_alone(&thing.text) } else { None };
        let subject = thing.subject.trim();
        let count = usize::from(!words.is_empty()) + thing.pictures.len();
        // The stack first, so that it is named before what lies in it.
        let stack = (count > 1).then(|| {
            let id = making.ids.next();
            let name = making.new_name(making.made);
            let stacks = txn.get_or_insert_map("stacks");
            let s = stacks.insert(txn, id.as_str(), MapPrelim::default());
            s.insert(txn, "made", iso(making.made));
            s.insert(txn, "name", name);
            if making.read.receiving != FIRST_BOX {
                s.insert(txn, "box", making.read.receiving.as_str());
            }
            (id, s)
        });
        let mut snippets = Vec::new();
        if let Some(address) = address {
            let mut page = vec![("sort", text("web")), ("url", text(address.trim()))];
            page.push(("title", text(subject)));
            page.push(("read", text(&iso(making.made))));
            let source = making.source(txn, page);
            let name = Some(subject).filter(|s| !s.is_empty());
            snippets.extend(making.text_snippet(txn, address, name, &[source]));
        } else if !words.is_empty() {
            snippets.extend(making.text_snippet(txn, &thing.text, None, &[]));
        }
        for picture in &thing.pictures {
            snippets.push(making.image_snippet(txn, picture));
        }
        let notes = txn.get_or_insert_map("notes");
        let unit = match stack {
            Some((id, _)) if snippets.len() > 1 => {
                for (snippet, order) in snippets.iter().zip(order_keys(snippets.len())) {
                    if let Some(Out::YMap(n)) = notes.get(txn, snippet) {
                        n.insert(txn, "in", id.as_str());
                        n.insert(txn, "order", order);
                    }
                }
                id
            }
            Some((id, _)) => {
                txn.get_or_insert_map("stacks").remove(txn, &id);
                snippets.first().cloned().unwrap_or_default()
            }
            None => snippets.first().cloned().unwrap_or_default(),
        };
        Made { unit, snippets, files: making.files.iter().cloned().collect() }
    };
    if made.snippets.is_empty() {
        return Ok(None);
    }
    notebook.append(&since(&doc, &before), now_ms())?;
    // What the notes hold is said with these files, so that no round takes them away as held by none.
    let mut held: BTreeSet<String> = notebook.held().into_iter().collect();
    held.extend(made.files.iter().cloned());
    notebook.say_held(&held.into_iter().collect::<Vec<_>>())?;
    Ok(Some(made))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::notebook::facts::{Camera, Pixels, Place};
    use yrs::{Array, GetString};

    /// Ids one after another, as the tests can foresee them.
    struct Counted(u32);

    impl Ids for Counted {
        fn next(&mut self) -> String {
            self.0 += 1;
            format!("id{:010}", self.0)
        }
    }

    /// A notebook as a computer left it: a box that receives, what names begin with, a snippet of a name a new one will have.
    fn written_before(notebook: &Notebook, clock: &dyn Clock, when: i64) -> Vec<u8> {
        let doc = Doc::with_client_id(7);
        {
            let mut txn = doc.transact_mut();
            let boxes = txn.get_or_insert_map("boxes");
            let b = boxes.insert(&mut txn, "boxfromthephone", MapPrelim::default());
            b.insert(&mut txn, "name", "From the phone");
            b.insert(&mut txn, "order", "a0");
            b.insert(&mut txn, "receives", true);
            let settings = txn.get_or_insert_map("settings");
            settings.insert(&mut txn, "prefix", "Phone");
            let notes = txn.get_or_insert_map("notes");
            let n = notes.insert(&mut txn, "oldsnippet01", MapPrelim::default());
            n.insert(&mut txn, "kind", "text");
            n.insert(&mut txn, "made", iso(when - 60_000));
            n.insert(&mut txn, "name", name_for(clock, when, "Phone"));
            n.insert(&mut txn, "went", ArrayPrelim::default());
            n.insert(&mut txn, "tags", MapPrelim::default());
            n.insert(&mut txn, "body", XmlFragmentPrelim::default());
        }
        let whole = doc.transact().encode_state_as_update_v1(&StateVector::default());
        notebook.append(&whole, when).unwrap();
        whole
    }

    fn picture(hash: char, name: &str, shown: Option<(char, &str)>, facts: Facts) -> Picture {
        let file = Stored { hash: hash.to_string().repeat(64), name: name.into(), made_from: None, alt: String::new() };
        let shown = match shown {
            Some((h, n)) => Stored {
                hash: h.to_string().repeat(64),
                name: n.into(),
                made_from: Some(file.hash.clone()),
                alt: String::new(),
            },
            None => file.clone(),
        };
        Picture { file, shown, facts }
    }

    /// 2026-11-25 14:32:07.250 in Coordinated Universal Time.
    const WHEN: i64 = 1_795_617_127_250;

    fn whence() -> Whence {
        Whence { device: "Pixel 9".into(), writer: "Ada Lovelace".into(), app: "Chrome".into() }
    }

    fn doc_of(notebook: &Notebook) -> Doc {
        let doc = Doc::new();
        let whole = whole::read(notebook.dir()).unwrap().unwrap();
        doc.transact_mut().apply_update(Update::decode_v1(&whole).unwrap()).unwrap();
        doc
    }

    fn map_of(doc: &Doc, part: &str, id: &str) -> HashMap<String, Any> {
        let txn = doc.transact();
        let Some(Out::YMap(m)) = txn.get_map(part).unwrap().get(&txn, id) else { panic!("{part} {id}") };
        m.iter(&txn)
            .filter_map(|(k, v)| match v {
                Out::Any(a) => Some((k.to_owned(), a)),
                _ => None,
            })
            .collect()
    }

    #[test]
    fn the_time_of_the_device_is_read_and_written_as_the_page_reads_it() {
        assert_eq!(iso(WHEN), "2026-11-25T14:32:07.250Z");
        assert_eq!(utc_moment(utc_parts(WHEN)), WHEN - 250);
        assert_eq!(name_for(&Utc, WHEN, "  Phone   notes "), "Phone notes 2026-11-25 14:32:07");
        assert_eq!(name_for(&Utc, WHEN, ""), "2026-11-25 14:32:07");
        assert_eq!(taken_parts("2026-11-20T10:00:05"), Some([2026, 11, 20, 10, 0, 5]));
        assert_eq!(taken_parts("2026-13-20T10:00:05"), None);
        // The device's own clock goes there and back.
        let back = DeviceClock.moment(DeviceClock.local(WHEN));
        assert_eq!(back, WHEN - 250);
    }

    #[test]
    fn the_keys_of_a_stack_are_those_the_page_makes() {
        let keys = order_keys(64);
        assert_eq!(&keys[..3], ["a0", "a1", "a2"]);
        assert_eq!(keys[10], "aA");
        assert_eq!(keys[36], "aa");
        assert_eq!(keys[61], "az");
        assert_eq!(keys[62], "b00");
        assert_eq!(keys[63], "b01");
    }

    #[test]
    fn an_address_alone_is_known_and_other_words_are_not() {
        assert_eq!(address_alone(" https://example.org/a?b \n"), Some("https://example.org/a?b"));
        assert_eq!(address_alone("HTTP://Example.org"), Some("HTTP://Example.org"));
        assert_eq!(address_alone("https://"), None);
        assert_eq!(address_alone("see https://example.org"), None);
        assert_eq!(address_alone("ftp://example.org"), None);
    }

    #[test]
    fn words_shared_are_a_text_snippet_in_the_box_that_receives_named_with_the_prefix_and_the_form_said_first() {
        let tmp = tempfile::tempdir().unwrap();
        let notebook = Notebook::at(tmp.path().join("notebook"));
        written_before(&notebook, &Utc, WHEN);
        let thing = Thing {
            text: "  \"A word\"\n\n and another  \n".into(),
            subject: "Including link: ".into(),
            when: WHEN,
            pictures: vec![],
        };
        let made =
            keep_with(&notebook, &thing, &whence(), &Utc, &mut Counted(0), Doc::with_client_id(9)).unwrap().unwrap();
        assert_eq!(made.snippets.len(), 1);
        assert_eq!(made.unit, made.snippets[0]);
        // Two changes more in the log: the form, then the snippet.
        assert_eq!(notebook.load().unwrap().updates.len(), 3);
        let doc = doc_of(&notebook);
        {
            let txn = doc.transact();
            let form = txn.get_map("form").unwrap();
            assert!(matches!(form.get(&txn, "3"), Some(Out::Any(Any::Bool(true)))));
        }
        let n = map_of(&doc, "notes", &made.unit);
        assert_eq!(n["kind"], text("text"));
        // The old snippet has the name the time gives: this one is numbered.
        assert_eq!(n["name"], text("Phone 2026-11-25 14:32:07 2"));
        assert_eq!(n["made"], text("2026-11-25T14:32:07.250Z"));
        assert_eq!(n["box"], text("boxfromthephone"));
        assert_eq!(n["seen"], Any::Bool(false));
        assert_eq!(n["first"], text("\"A word\"\nand another"));
        assert!(!n.contains_key("sources"), "no source: the subject is the app's own words");
        let Any::Map(about) = &n["about"] else { panic!() };
        assert_eq!(about["way"], text("shared"));
        assert_eq!(about["device"], text("Pixel 9"));
        assert_eq!(about["writer"], text("Ada Lovelace"));
        assert_eq!(about["app"], text("Chrome"));
        // The text: a paragraph to each line, of the kind text.
        let txn = doc.transact();
        let Some(Out::YMap(snippet)) = txn.get_map("notes").unwrap().get(&txn, &made.unit) else { panic!() };
        let Some(Out::YXmlFragment(body)) = snippet.get(&txn, "body") else { panic!("no body") };
        let paragraphs: Vec<_> = body
            .children(&txn)
            .map(|child| {
                let yrs::XmlOut::Element(p) = child else { panic!("not a paragraph") };
                let words: String = p
                    .children(&txn)
                    .filter_map(|t| match t {
                        yrs::XmlOut::Text(t) => Some(t.get_string(&txn)),
                        _ => None,
                    })
                    .collect();
                (p.tag().to_string(), p.get_attribute(&txn, "kind"), p.get_attribute(&txn, "indent"), words)
            })
            .collect();
        let paragraph = |words: &str| {
            ("paragraph".to_owned(), Some(Out::Any(text("text"))), Some(Out::Any(int(0))), words.to_owned())
        };
        assert_eq!(paragraphs, [paragraph("\"A word\""), paragraph("and another")]);
    }

    #[test]
    fn an_address_alone_is_named_by_the_subject_with_the_page_as_its_source_the_same_page_once() {
        let tmp = tempfile::tempdir().unwrap();
        let notebook = Notebook::at(tmp.path().join("notebook"));
        let thing =
            Thing { text: "https://example.org/owls".into(), subject: "Owls".into(), when: WHEN, pictures: vec![] };
        let first = keep_with(&notebook, &thing, &Whence::default(), &Utc, &mut Counted(0), Doc::with_client_id(9))
            .unwrap()
            .unwrap();
        let second = keep_with(&notebook, &thing, &Whence::default(), &Utc, &mut Counted(100), Doc::with_client_id(10))
            .unwrap()
            .unwrap();
        let doc = doc_of(&notebook);
        let a = map_of(&doc, "notes", &first.unit);
        let b = map_of(&doc, "notes", &second.unit);
        assert_eq!(a["name"], text("Owls"));
        assert_eq!(a["sources"], b["sources"], "one source for the same page");
        assert!(!a.contains_key("box"), "the first box receives where none is marked");
        let Any::Array(sources) = &a["sources"] else { panic!() };
        let Any::String(id) = &sources[0] else { panic!() };
        let txn = doc.transact();
        let Some(Out::Any(Any::Map(page))) = txn.get_map("sources").unwrap().get(&txn, id) else { panic!() };
        assert_eq!(page["sort"], text("web"));
        assert_eq!(page["url"], text("https://example.org/owls"));
        assert_eq!(page["title"], text("Owls"));
        assert_eq!(page["read"], text("2026-11-25T14:32:07.250Z"));
        assert_eq!(page["id"], text(id));
        // No prefix, no box, no about but the way.
        let Any::Map(about) = &a["about"] else { panic!() };
        assert_eq!(about.len(), 1);
    }

    #[test]
    fn words_and_pictures_are_a_stack_named_by_the_time_each_picture_timed_by_when_it_was_taken_and_held() {
        let tmp = tempfile::tempdir().unwrap();
        let notebook = Notebook::at(tmp.path().join("notebook"));
        let photograph = Facts {
            time: None,
            taken: Some("2026-11-20T10:00:05".into()),
            place: Some(Place { lat: 59.9, lon: 10.75 }),
            camera: Some(Camera { make: Some("Google".into()), model: Some("Pixel 9".into()) }),
            pixels: Some(Pixels { width: 4000, height: 3000 }),
            turned: Some(6),
        };
        let thing = Thing {
            text: "Look".into(),
            subject: String::new(),
            when: WHEN,
            pictures: vec![
                picture('a', "IMG_1.jpg", Some(('b', "IMG_1.png")), photograph),
                picture('c', "screen.png", None, Facts::default()),
            ],
        };
        let made =
            keep_with(&notebook, &thing, &whence(), &Utc, &mut Counted(0), Doc::with_client_id(9)).unwrap().unwrap();
        assert_eq!(made.snippets.len(), 3);
        assert_eq!(made.files, ["a".repeat(64), "b".repeat(64), "c".repeat(64)]);
        assert_eq!(notebook.held(), made.files, "said to be held");
        let doc = doc_of(&notebook);
        let stack = map_of(&doc, "stacks", &made.unit);
        assert_eq!(stack["name"], text("2026-11-25 14:32:07"));
        let orders: Vec<_> = made.snippets.iter().map(|id| map_of(&doc, "notes", id)).collect();
        assert_eq!(orders.iter().map(|n| n["order"].clone()).collect::<Vec<_>>(), [text("a0"), text("a1"), text("a2")]);
        assert!(orders.iter().all(|n| n["in"] == text(&made.unit)));
        assert_eq!(orders[0]["name"], text("2026-11-25 14:32:07 2"));
        let photo = &orders[1];
        assert_eq!(photo["kind"], text("image"));
        assert_eq!(photo["made"], text("2026-11-20T10:00:05.000Z"));
        assert_eq!(photo["name"], text("2026-11-20 10:00:05"));
        let Any::Map(image) = &photo["image"] else { panic!() };
        assert_eq!(image["hash"], text(&"b".repeat(64)));
        assert_eq!(image["extension"], text("png"));
        let Any::Map(about) = &photo["about"] else { panic!() };
        assert_eq!(about["turned"], int(6));
        let Any::Map(camera) = &about["camera"] else { panic!() };
        assert_eq!(camera["model"], text("Pixel 9"));
        let txn = doc.transact();
        let files = txn.get_map("files").unwrap();
        let Some(Out::Any(Any::Map(shown))) = files.get(&txn, &"b".repeat(64)) else { panic!() };
        assert_eq!(shown["madeFrom"], text(&"a".repeat(64)));
        assert_eq!(shown["taken"], text("2026-11-25T14:32:07Z"));
        assert_eq!(orders[2]["name"], text("2026-11-25 14:32:07 3"));
    }

    #[test]
    fn nothing_is_written_where_nothing_was_shared() {
        let tmp = tempfile::tempdir().unwrap();
        let notebook = Notebook::at(tmp.path().join("notebook"));
        let thing = Thing { text: " \n ".into(), ..Thing::default() };
        assert_eq!(keep(&notebook, &thing, &Whence::default()).unwrap(), None);
        assert!(!notebook.dir().exists());
    }

    /// The parts of a document as JSON, to tell whether two hold the same, whatever order their maps were written in.
    fn json_of(whole: &[u8]) -> Vec<serde_json::Value> {
        let doc = Doc::new();
        doc.transact_mut().apply_update(Update::decode_v1(whole).unwrap()).unwrap();
        let txn = doc.transact();
        ["notes", "stacks", "sources", "files", "form", "boxes", "settings"]
            .iter()
            .map(|part| txn.get_map(*part).map_or(serde_json::Value::Null, |m| canon(Out::YMap(m), &txn)))
            .collect()
    }

    /// What a part of a document holds, as JSON whose maps are in the order of their keys, a text's attributes too.
    fn canon(out: Out, txn: &yrs::Transaction) -> serde_json::Value {
        use yrs::XmlOut;
        fn of_xml(node: XmlOut, txn: &yrs::Transaction) -> serde_json::Value {
            match node {
                XmlOut::Element(e) => {
                    let attributes: std::collections::BTreeMap<String, String> =
                        e.attributes(txn).map(|(k, v)| (k.to_owned(), v.to_string(txn))).collect();
                    let children: Vec<_> = e.children(txn).map(|c| of_xml(c, txn)).collect();
                    serde_json::json!([e.tag().to_string(), attributes, children])
                }
                XmlOut::Text(t) => serde_json::json!(t.get_string(txn)),
                XmlOut::Fragment(f) => serde_json::json!(f.children(txn).map(|c| of_xml(c, txn)).collect::<Vec<_>>()),
            }
        }
        match out {
            Out::YMap(m) => {
                let fields: std::collections::BTreeMap<String, serde_json::Value> =
                    m.iter(txn).map(|(k, v)| (k.to_owned(), canon(v, txn))).collect();
                serde_json::json!(fields)
            }
            Out::YXmlFragment(f) => of_xml(XmlOut::Fragment(f), txn),
            Out::YArray(a) => serde_json::json!(a.iter(txn).map(|v| canon(v, txn)).collect::<Vec<_>>()),
            Out::Any(any) => serde_json::to_value(&any).unwrap_or_default(),
            _ => serde_json::Value::Null,
        }
    }

    /// A file of the store as the page is given it (`FileView`).
    fn file_view(stored: &Stored) -> serde_json::Value {
        serde_json::json!({
            "hash": stored.hash, "name": stored.name, "width": null, "alt": stored.alt,
            "madeFrom": stored.made_from,
        })
    }

    /// The thing as the page would have been given it from the inbox (`InboxItem`), for the test of the interface.
    fn inbox_item(thing: &Thing) -> serde_json::Value {
        let files: Vec<_> = thing
            .pictures
            .iter()
            .map(|p| {
                serde_json::json!({
                    "file": file_view(&p.file), "shown": file_view(&p.shown),
                    "time": p.facts.time, "taken": p.facts.taken, "place": p.facts.place,
                    "camera": p.facts.camera, "pixels": p.facts.pixels, "turned": p.facts.turned,
                })
            })
            .collect();
        serde_json::json!({
            "id": "thing", "kind": "shared", "url": "", "title": thing.subject, "when": iso(thing.when),
            "text": thing.text, "html": "", "alt": "", "image": null, "doc": null, "files": files,
        })
    }

    /// Writes what `keep` makes of three things into a document, and the
    /// document before and after as a file the test of the interface reads
    /// through the model (`src/lib/phone/keeping.test.ts`), with the things as
    /// the page would have been given them: the file is written anew only
    /// where what the documents hold has changed.
    #[test]
    fn what_is_kept_is_written_for_the_test_of_the_interface() {
        use base64::Engine;
        let b64 = base64::engine::general_purpose::STANDARD;
        let photograph = Facts {
            time: None,
            taken: Some("2026-11-20T10:00:05".into()),
            place: Some(Place { lat: 59.9, lon: 10.75 }),
            camera: Some(Camera { make: Some("Google".into()), model: Some("Pixel 9".into()) }),
            pixels: Some(Pixels { width: 4000, height: 3000 }),
            turned: Some(6),
        };
        let things = [
            (
                "words and two pictures",
                Thing {
                    text: "Look at this\n\n  and this ".into(),
                    subject: "Including link: ".into(),
                    when: WHEN,
                    pictures: vec![
                        picture('a', "IMG_1.jpg", Some(('b', "IMG_1.png")), photograph),
                        picture(
                            'c',
                            "screen.png",
                            None,
                            Facts { pixels: Some(Pixels { width: 1080, height: 2400 }), ..Facts::default() },
                        ),
                    ],
                },
            ),
            (
                "an address alone",
                Thing {
                    text: "https://example.org/owls".into(),
                    subject: "Owls".into(),
                    when: WHEN + 1000,
                    pictures: vec![],
                },
            ),
            ("words alone", Thing { text: "\"A word\"".into(), subject: String::new(), when: WHEN, pictures: vec![] }),
        ];
        let mut cases = Vec::new();
        let mut client = 20;
        for (name, thing) in things {
            let tmp = tempfile::tempdir().unwrap();
            let notebook = Notebook::at(tmp.path().join("notebook"));
            let before = written_before(&notebook, &Utc, WHEN);
            client += 1;
            keep_with(&notebook, &thing, &whence(), &Utc, &mut Counted(0), Doc::with_client_id(client))
                .unwrap()
                .unwrap();
            let after = whole::read(notebook.dir()).unwrap().unwrap();
            cases.push((name, thing, before, after));
        }
        let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../src/lib/phone/keeping.fixture.json");
        let there: Option<serde_json::Value> =
            std::fs::read_to_string(&path).ok().and_then(|text| serde_json::from_str(&text).ok());
        let same = there.as_ref().is_some_and(|there| {
            let Some(old) = there["cases"].as_array() else { return false };
            old.len() == cases.len()
                && old.iter().zip(&cases).all(|(old, (name, thing, before, after))| {
                    let bytes = |key: &str| b64.decode(old[key].as_str().unwrap_or_default()).unwrap_or_default();
                    old["name"] == *name
                        && old["item"] == inbox_item(thing)
                        && json_of(&bytes("before")) == json_of(before)
                        && json_of(&bytes("after")) == json_of(after)
                })
        });
        if !same {
            let fixture = serde_json::json!({
                "written": "by what_is_kept_is_written_for_the_test_of_the_interface in crates/core/src/notebook/keeping.rs; do not change it by hand",
                "when": WHEN,
                "whence": { "device": whence().device, "writer": whence().writer, "app": whence().app },
                "cases": cases.iter().map(|(name, thing, before, after)| serde_json::json!({
                    "name": name, "item": inbox_item(thing),
                    "before": b64.encode(before), "after": b64.encode(after),
                })).collect::<Vec<_>>(),
            });
            std::fs::write(&path, serde_json::to_string_pretty(&fixture).unwrap() + "\n").unwrap();
        }
    }
}
