//! Pages laid one by one, by hand.
//!
//! What is done to a page is a change of the design, worked out here and
//! written by the window as the writer's own, by its path: one step of undo.
//! The pages of the document, or of an element that has pages of its own, are
//! a list of designs in `uses`, the first for its first page and the last for
//! all the rest (`Design::pages_of`). A page that is laid by hand has a place
//! of its own in that list, and a design that is its own alone (`own`): what is
//! said of that page alone is said there, as its boxes and what each carries.
//! Where a page is made by the last of the list, the list is first made as long
//! as to reach it, each page before it by the design it has.
//!
//! - **A page added**, after or before another, is empty: its design is based
//!   on that of the pages that come after all those laid, without what carries
//!   the running text, which goes on after it.
//! - **A page whose boxes are copied** has its boxes, and waits to be told what
//!   each of those that named an element or a picture carries.
//! - **A page taken away** takes its boxes with it, and never a text: what they
//!   named stands among what is not placed yet.
//! - **A page moved**, or two that face each other, stands before another.
//! - **Another design for a page** is said of it alone, or of every page like it:
//!   where the design comes in what an element of a kind has, of all of those.
//! - **A design made of a page** is its boxes and how they look, without what
//!   they carry, with a name the writer gives it; the page is then made by it,
//!   and keeps what each of its boxes carries.
//!
//! The pages of a design that holds within one element are not laid by hand.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::read::carried::Pages;
use crate::read::design::{Design, TEXT, step_of};
use crate::read::reading::Element;
use crate::read::sheet::{ALL, BASED, BOXES, Carries, NAME, OWN, Use};
use crate::set::book::Book;

/// Where a box stands on a page, by any of which it has a place of its own.
const PLACE: [&str; 7] = ["from", "inner", "outer", "top", "foot", "width", "height"];

/// What is done to a page.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "do", rename_all = "camelCase")]
pub enum Laying {
    /// An empty page after it, with a design of its own by this id.
    After { id: String },
    /// The same, before it.
    Before { id: String },
    /// A page after it with the same boxes, empty.
    Copy { id: String },
    /// It is taken away, with its boxes.
    Away,
    /// It is moved, with the page after it where `count` is two, to stand
    /// before the page `to`, counted from 1, or after the last of them where
    /// `to` is one past that.
    Move { count: usize, to: usize },
    /// Another of the designs of the document for it: for it alone, with a
    /// design of its own by `id` where it has none, or for every page like it.
    Design {
        name: String,
        every: bool,
        #[serde(default)]
        id: String,
    },
    /// A design of the document made of it, by `id`, with the name the writer gives it.
    Make { id: String, name: String },
    /// The number and the name of an element on it each by itself (`together: apart`), each in a box of its own on
    /// the first page of the element: of every element like it, or of it alone. That page is given a design of its own
    /// by `id`, made on the one it had, with a box for the number and one for the name where it has none, so that
    /// nothing else with that design is changed. Of it alone, the window says by hand of its name that they stand
    /// apart; of every one, it is said of the level or the other part.
    Apart {
        element: String,
        every: bool,
        #[serde(default)]
        id: String,
        /// Where no element of it is on the pages, of every one: the level or the other part, by its id. Its first
        /// page is then the design that its pages begin with where it says one, or else that of the running text.
        #[serde(default)]
        level: String,
    },
}

/// What is to be said of the design, so that it is done.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Laid {
    /// The designs of pages of which all that the document says is let go
    /// first, by every path under `pages/<name>`: those that are gone, and
    /// those said here anew whole.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub let_go: Vec<String>,
    /// The changes of the design, by their paths.
    pub say: BTreeMap<String, Value>,
    /// The page on which what was done is to be seen, counted from 1.
    pub page: usize,
}

/// What a page is among the pages it is one of, where it can be laid by hand.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PageLaid {
    /// The name of its design.
    pub design: String,
    /// What the writer called that, where it was made of a page.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub called: Option<String>,
    /// Its design is its own alone, laid by hand: what is said of it alone is said there.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub own: bool,
    /// The design that its own is made on, where it has one: what is said of every page like it is said there.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub based: Option<String>,
    /// It has a place of its own among its pages, and is not one of those that
    /// come after all of them: it can be taken away and moved.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub once: bool,
    /// It is the first of its pages.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub first: bool,
    /// Where another design is said for every page like it, and those are of
    /// every element of a division: what that is called in the document's own
    /// words, *chapter*.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub every: Option<String>,
}

/// The pages that a page is one of.
struct Run<'a> {
    /// What `uses` says them by: `all`, or `#` and the id of the element.
    key: String,
    element: Option<&'a Element>,
    pages: &'a Pages,
    /// Where the page stands among them, counted from 0.
    at: usize,
}

impl Run<'_> {
    /// The designs of the pages, from the first to that which is for all the rest.
    fn list(&self) -> Vec<String> {
        self.pages.designs.clone()
    }
}

/// What a page is among those it is one of; none where it cannot be laid by hand.
pub fn laid_of(book: &Book, n: usize) -> Option<PageLaid> {
    let run = run_of(book, n)?;
    let design = &book.design;
    let list = run.list();
    let last = list.len() - 1;
    let name = list.get(run.at.min(last))?.clone();
    let (page_key, then_key) = keys_of(design, &run);
    let key = if run.at == 0 { page_key } else { then_key };
    let every = run
        .element
        .filter(|e| key == e.like)
        .and_then(|e| e.is.as_ref())
        .map(|is| design.called(&is.id, book.flow.read.about.language.as_deref()));
    Some(PageLaid {
        called: design.pages.get(&name).and_then(|said| said.get(NAME)).and_then(Value::as_str).map(str::to_owned),
        own: design.is_own(&name),
        based: design.is_own(&name).then(|| based_of(design, &name)),
        once: comes_once(design, &list, run.at),
        first: run.at == 0,
        every,
        design: name,
    })
}

/// What is to be said of the design for something to be done to a page,
/// counted from 1; none where it cannot be done there.
pub fn lay(book: &Book, number: usize, laying: &Laying) -> Option<Laid> {
    let n = number.checked_sub(1)?;
    if let Laying::Apart { element, every, id, level } = laying {
        return match element.trim().is_empty() {
            true => apart_of_level(book, number, level, id),
            false => apart(book, number, element, *every, id),
        };
    }
    let run = run_of(book, n)?;
    let design = &book.design;
    let mut list = run.list();
    let last = list.len() - 1;
    let mut out = Laid { page: number, ..Laid::default() };
    let mut page = |name: &str, said: Value| _ = out.say.insert(format!("pages/{}", step_of(name)), said);
    match laying {
        Laying::After { id } | Laying::Before { id } => {
            let name = own_name(id)?;
            reach(&mut list, run.at);
            let after = matches!(laying, Laying::After { .. });
            list.insert(run.at + usize::from(after), name.clone());
            page(&name, empty_page(design, &list[list.len() - 1]));
            out.page = number + usize::from(after);
        }
        Laying::Copy { id } => {
            let name = own_name(id)?;
            reach(&mut list, run.at);
            page(&name, copy_of(book, n, &list[run.at]));
            list.insert(run.at + 1, name);
            out.page = number + 1;
        }
        Laying::Away => {
            if !comes_once(design, &list, run.at) {
                return None;
            }
            let name = list.remove(run.at);
            if design.is_own(&name) && !list.contains(&name) {
                out.let_go.push(name);
            }
            out.page = number.min(book.pages.len().saturating_sub(1)).max(1);
        }
        Laying::Move { count, to } => {
            let count = (*count).clamp(1, 2);
            if (run.at..run.at + count).any(|at| !comes_once(design, &list, at)) {
                return None;
            }
            // Where it is to stand, among the same pages: before a page of them, or after the last.
            let there = match to.checked_sub(1).and_then(|to| run_of(book, to)) {
                Some(there) if there.key == run.key => there.at,
                _ if to.checked_sub(1)? == book.pages.len() || is_after(book, &run, to - 1) => last,
                _ => return None,
            };
            if there >= run.at && there <= run.at + count {
                return None;
            }
            reach(&mut list, there.max(run.at + count - 1));
            let moving: Vec<String> = list.drain(run.at..run.at + count).collect();
            let there = if there > run.at { there - count } else { there };
            out.page = number - run.at + there;
            list.splice(there..there, moving);
        }
        Laying::Design { name, every, id } => {
            if !design.pages.contains_key(name) && name != TEXT {
                return None;
            }
            if *every {
                return every_page(design, &run, name, number);
            }
            reach(&mut list, run.at);
            let now = list[run.at].clone();
            if design.is_own(&now) {
                let said = own_based_on(design, &now, name);
                out.let_go.push(now.clone());
                page(&now, said);
            } else {
                let own = own_name(id)?;
                page(&own, json!({OWN: true, BASED: name}));
                list[run.at] = own;
            }
        }
        Laying::Apart { .. } => return None,
        Laying::Make { id, name } => {
            let made = format!("design-{}", own_id(id)?);
            reach(&mut list, run.at);
            let now = list[run.at].clone();
            let alone = book.pages[n].alone.as_deref();
            if design.is_own(&now) {
                let said = design.pages.get(&now).cloned().unwrap_or_default();
                let mut of: serde_json::Map<String, Value> = said.clone();
                of.remove(OWN);
                of.insert(NAME.into(), name.as_str().into());
                emptied(&mut of);
                let carried = carried_only(&said);
                page(&made, of.into());
                page(&now, json!({OWN: true, BASED: made, BOXES: carried}));
                out.let_go.push(now);
            } else {
                page(&made, json!({NAME: name, BASED: now}));
                let own = own_name(id)?;
                let mut said = json!({OWN: true, BASED: made});
                // What was drawn on the page is of it alone, and comes with it.
                if let Some(drawn) = alone.and_then(|a| a.get(crate::read::adjusting::DRAWN)) {
                    said[BOXES] = drawn.clone();
                }
                page(&own, said);
                list[run.at] = own;
            }
        }
    }
    say_list(design, &run, &list, &mut out.say);
    Some(out)
}

/// What a design of pages that was made for the number and the name of a level or an element to stand each by itself
/// says of that: for which key of `uses` it was made, and the design of the first page that key had before, where it
/// said one. Nothing else reads it.
pub const APART_OF: &str = "apart";

/// The room between the number and the name of an element each by itself in a box, and about either for the text.
const APART: f64 = 12.0;

/// What is to be said for the number and the name of an element to stand each by itself, on the first page of its own
/// that it has, or else on that its name is on, counted from 1. Its first page is given a design of its own made on the
/// one it has, with the boxes that it lacks: the number at the top of the margins, and the name under it, the text
/// going round both. Nothing where the element is no level or other part, or has no such page.
fn apart(book: &Book, number: usize, element: &str, every: bool, id: &str) -> Option<Laid> {
    let design = &book.design;
    let read = &book.flow.read;
    let at = read.elements.iter().position(|e| e.id.as_deref() == Some(element) && !e.notes)?;
    let of = &read.elements[at];
    let is = of.is.as_ref()?;
    let first = match of.pages.as_deref() {
        Some(pages) => pages.designs.first()?.clone(),
        None => book.pages.get(number - 1)?.design.as_deref()?.to_owned(),
    };
    // Of every one like it where its pages are said, or else of what it is; of it alone, by its id.
    let key = match every {
        true => [of.like.clone(), format!("level-{}", of.level)]
            .into_iter()
            .find(|key| design.uses.get(key).is_some_and(|u| !u.page.trim().is_empty()))
            .unwrap_or_else(|| is.id.to_string()),
        false => format!("#{element}"),
    };
    apart_on(design, number, (&is.id, every), &first, &key, id)
}

/// The same of a level or an other part of which no element is on the pages: its first page is the design that its
/// pages begin with where it says one, or else that of the running text, on which its name would stand.
fn apart_of_level(book: &Book, number: usize, level: &str, id: &str) -> Option<Laid> {
    let design = &book.design;
    design.is_of(level)?;
    let used = design.uses.get(level).filter(|u| !u.page.trim().is_empty());
    let first = match used {
        Some(used) => design.pages_of(Some(used)).first()?.clone(),
        None => design.pages_of(None).last()?.clone(),
    };
    apart_on(design, number, (level, true), &first, level, id)
}

/// What makes the number and the name of what is `of` stand each by itself on a first page of the design `first`:
/// said of it where `every`, and a design of its own for that page by `id`, said for `key` in `uses`, where it has no
/// box for the number.
fn apart_on(
    design: &Design,
    number: usize,
    (of, every): (&str, bool),
    first: &str,
    key: &str,
    id: &str,
) -> Option<Laid> {
    let mut out = Laid { page: number, ..Laid::default() };
    if every {
        out.say.insert(format!("parts/{}/together", step_of(of)), "apart".into());
    }
    let has = |carries: Carries| design.boxes_of(first).iter().any(|(_, box_)| box_.carries == carries);
    if !has(Carries::Number) {
        let made = format!("design-{}", own_id(id)?);
        let style = format!("heading-{of}");
        let mut sign = design.paragraph(&style, 0, &[]);
        design.sign(&mut sign, &style, &[]);
        let high = design.look(&sign).line_spacing.max(1.0);
        // By names that no box of that page has: where `number` is the box with the number of the page, one by that name
        // would be that box, standing where it does, and the page would have no number.
        let free = |name: &str| {
            let named = |n: u32| if n == 1 { name.to_owned() } else { format!("{name}-{n}") };
            let taken = |name: &String| {
                [false, true].into_iter().any(|left| design.said_of_page(first, left, &["boxes", name]).is_some())
            };
            (1..).map(named).find(|name| !taken(name)).unwrap_or_default()
        };
        let mut boxes = serde_json::Map::new();
        boxes.insert(free("number"), json!({"carries": "number", "top": 0, "away": APART}));
        if !has(Carries::Name) {
            boxes.insert(free("name"), json!({"carries": "name", "top": high + APART, "away": APART}));
        }
        let based = if design.is_own(first) { based_of(design, first) } else { first.to_owned() };
        // What it was made for, so that Back to the name can leave the pages as they were before it.
        let was = design.uses.get(key).map(|used| used.page.trim()).filter(|page| !page.is_empty());
        let made_for = json!({"key": key, "was": was});
        out.say.insert(format!("pages/{}", step_of(&made)), json!({BASED: based, BOXES: boxes, APART_OF: made_for}));
        out.say.insert(format!("uses/{}/page", step_of(key)), made.into());
    }
    Some(out)
}

/// The pages a page is one of, and where it stands among them; none of one
/// left empty, of one of pages that the text comes back to after those of
/// another element, and of one of pages of a design within an element.
fn run_of(book: &Book, n: usize) -> Option<Run<'_>> {
    let page = book.pages.get(n)?;
    page.design.as_ref()?;
    let read = &book.flow.read;
    let (key, element, pages) = match page.on {
        None => (ALL.to_owned(), None, &*read.pages),
        Some(e) => {
            let element = read.elements.get(e)?;
            (format!("#{}", element.id.as_deref()?), Some(element), element.pages.as_deref()?)
        }
    };
    if pages.by != 0 {
        return None;
    }
    let mut start = n;
    loop {
        let here = &book.pages[start];
        if here.on != page.on {
            return None;
        }
        if start == 0 || (page.on.is_some() && here.opens) {
            break;
        }
        start -= 1;
    }
    if page.on.is_some() && !book.pages[start].opens {
        return None;
    }
    let at = book.pages[start..n].iter().filter(|p| p.design.is_some()).count();
    Some(Run { key, element, pages, at })
}

/// Whether a page has a place of its own among its pages, which can be taken away and moved: one laid by hand, or one
/// whose design is another than that of all that come after those that come once. A first page made as all the rest
/// are has none.
fn comes_once(design: &Design, list: &[String], at: usize) -> bool {
    let last = list.len() - 1;
    at < last && (design.is_own(&list[at]) || list[at] != list[last])
}

/// Whether a page is the first after all of some pages.
fn is_after(book: &Book, run: &Run, n: usize) -> bool {
    let Some(before) = n.checked_sub(1).and_then(|before| run_of(book, before)) else { return false };
    before.key == run.key && book.pages.get(n).is_none_or(|_| run_of(book, n).is_none_or(|r| r.key != run.key))
}

/// The design that another is made on: `text` where it says none.
fn based_of(design: &Design, name: &str) -> String {
    let said = design.pages.get(name).and_then(|said| said.get(BASED)).and_then(Value::as_str);
    said.filter(|based| !based.trim().is_empty()).unwrap_or(TEXT).to_owned()
}

/// The name of a design that is one page's own.
fn own_name(id: &str) -> Option<String> {
    Some(format!("page-{}", own_id(id)?))
}

fn own_id(id: &str) -> Option<&str> {
    let id = id.trim();
    (!id.is_empty() && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')).then_some(id)
}

/// Makes the list as long as to give the page at `at` a place of its own, the
/// pages before it as they are, and that for all the rest last.
fn reach(list: &mut Vec<String>, at: usize) {
    let rest = list[list.len() - 1].clone();
    while list.len() < at + 2 {
        list.insert(list.len() - 1, rest.clone());
    }
}

/// A page with nothing on it, as the pages after all those laid are, but for the running text.
fn empty_page(design: &Design, rest: &str) -> Value {
    let mut boxes = serde_json::Map::new();
    for (name, of) in design.boxes_of(rest) {
        if of.carries == Carries::Text {
            boxes.insert(name, Value::Null);
        }
    }
    json!({OWN: true, BASED: rest, BOXES: boxes})
}

/// A page's boxes on a page of their own, each that named something waiting to be told what it carries.
fn copy_of(book: &Book, n: usize, now: &str) -> Value {
    let design = &book.design;
    let mut said = if design.is_own(now) {
        design.pages.get(now).cloned().unwrap_or_default()
    } else {
        serde_json::Map::from_iter([(BASED.to_owned(), Value::from(now))])
    };
    said.insert(OWN.into(), true.into());
    said.remove(NAME);
    if let Some(Value::Object(drawn)) =
        book.pages[n].alone.as_deref().and_then(|a| a.get(crate::read::adjusting::DRAWN))
    {
        let boxes = said.entry(BOXES).or_insert_with(|| json!({}));
        if let Value::Object(boxes) = boxes {
            for (name, of) in drawn {
                boxes.insert(name.clone(), of.clone());
            }
        }
    }
    emptied(&mut said);
    said.into()
}

/// Of the boxes said in a design of pages, those that name something name nothing, and wait for it.
fn emptied(said: &mut serde_json::Map<String, Value>) {
    let Some(Value::Object(boxes)) = said.get_mut(BOXES) else { return };
    for of in boxes.values_mut() {
        let Value::Object(of) = of else { continue };
        let names = of
            .get("carries")
            .and_then(Value::as_object)
            .is_some_and(|c| c.contains_key("element") || c.contains_key("figure"));
        if names {
            of.insert("carries".into(), "nothing".into());
            of.insert("empty".into(), true.into());
        }
    }
}

/// What the boxes of a design of a page carry, where they name something.
fn carried_only(said: &serde_json::Map<String, Value>) -> Value {
    let mut out = serde_json::Map::new();
    for (name, of) in said.get(BOXES).and_then(Value::as_object).into_iter().flatten() {
        let carries = of
            .get("carries")
            .filter(|c| c.as_object().is_some_and(|c| c.contains_key("element") || c.contains_key("figure")));
        if let Some(carries) = carries {
            // It is no box that stands empty, as the design made of it has it.
            let empty = of.get("empty").cloned().unwrap_or(false.into());
            out.insert(name.clone(), json!({"carries": carries, "empty": empty}));
        }
    }
    out.into()
}

/// A page's own design made on another: what it says of a box that the other
/// has not and that has no place of its own is let go.
fn own_based_on(design: &Design, own: &str, on: &str) -> Value {
    let mut said = design.pages.get(own).cloned().unwrap_or_default();
    said.insert(BASED.into(), on.into());
    let there: Vec<String> = design.boxes_of(on).into_iter().map(|b| b.0).collect();
    if let Some(Value::Object(boxes)) = said.get_mut(BOXES) {
        boxes.retain(|name, of| {
            there.contains(name) || of.as_object().is_some_and(|of| PLACE.iter().any(|p| of.contains_key(*p)))
        });
    }
    said.into()
}

/// Where `uses` says the design of the first page of some pages, and where those after it.
fn keys_of(design: &Design, run: &Run) -> (String, String) {
    let Some(element) = run.element else { return (ALL.to_owned(), ALL.to_owned()) };
    let level = format!("level-{}", element.level);
    let all = [run.key.as_str(), element.like.as_str(), level.as_str()];
    let found = |has: &dyn Fn(&Use) -> bool| {
        all.iter().find(|key| design.uses.get(**key).is_some_and(has)).map(|key| (*key).to_owned())
    };
    let page = found(&|u| !u.page.trim().is_empty()).unwrap_or_else(|| run.key.clone());
    let then = found(&|u| !u.then.is_empty()).unwrap_or_else(|| ALL.to_owned());
    (page, then)
}

/// Another design said of every page like one: in what is said of every element
/// of its kind where the page has its design from there.
fn every_page(design: &Design, run: &Run, name: &str, number: usize) -> Option<Laid> {
    let (page_key, then_key) = keys_of(design, run);
    let mut out = Laid { page: number, ..Laid::default() };
    if run.at == 0 {
        out.say.insert(format!("uses/{}/page", step_of(&page_key)), name.into());
        return Some(out);
    }
    let used = design.uses.get(&then_key);
    let mut then = match used {
        Some(used) if !used.then.is_empty() => used.then.clone(),
        _ => design.pages_of(None)[1..].to_vec(),
    };
    let at = (run.at - 1).min(then.len() - 1);
    then[at] = name.to_owned();
    if then_key == ALL {
        keep_the_others(design, &then, &mut out.say);
    }
    out.say.insert(format!("uses/{}/then", step_of(&then_key)), then.into());
    Some(out)
}

/// Says the list of designs of some pages.
fn say_list(design: &Design, run: &Run, list: &[String], say: &mut BTreeMap<String, Value>) {
    let key = step_of(&run.key);
    say.insert(format!("uses/{key}/page"), list[0].clone().into());
    say.insert(format!("uses/{key}/then"), list[1..].to_vec().into());
    if run.key == ALL {
        keep_the_others(design, &list[1..], say);
    }
}

/// What says nothing of the pages after the first of an element has those of
/// the document: where those are another, it is said what it had.
fn keep_the_others(design: &Design, then: &[String], say: &mut BTreeMap<String, Value>) {
    let had = design.pages_of(None)[1..].to_vec();
    if had == then {
        return;
    }
    for (key, used) in &design.uses {
        if key != ALL && used.then.is_empty() {
            say.insert(format!("uses/{}/then", step_of(key)), had.clone().into());
        }
    }
}
