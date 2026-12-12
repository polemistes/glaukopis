//! What a page says of itself: its number, and the names it stands under,
//! in the words a box has of its own.
//!
//! It is worked out when all pages are made, and has no part in how they are
//! made: so a page that only comes to have another number is the same page.
//!
//! In such words `{page}` is the number of the page, `{pages}` how many
//! there are, `{title}`, `{subtitle}` and `{author}` those of the document,
//! `{name}` the element whose pages these are, `{name-1}` the name so deep
//! that the page stands under and `{number-1}` its number. Where a name
//! begins on the page it is the first that does, else the one before. `@`
//! and a name is a word of the document's language, as before a figure.
//! Where all the fields in them come to nothing, nothing is printed.

use std::sync::Arc;

use super::counting::Sign;
use super::design::Design;
use super::flow::Flow;
use super::lines::{Line, Measured, Room, Want};
use super::paging::Page;
use super::reading::{About, Lane};
use super::ready::Ready;
use super::settings::Look;
use super::sheet::BoxDesign;
use super::{letters, sheet::ALL};

/// The style of words in a box of their own.
const STYLE: &str = "running";
/// So deep names are known.
const DEEP: usize = 6;

/// One piece of some words.
#[derive(Debug, Clone, PartialEq)]
enum Part {
    Words(String),
    Page,
    Pages,
    Title,
    Subtitle,
    Author,
    /// The element whose pages these are, or the one so deep.
    Name(Option<usize>),
    Number(Option<usize>),
}

/// The words of a box, as they are said, and how they look.
#[derive(Debug, Clone, PartialEq)]
pub struct Words {
    parts: Vec<Part>,
    pub look: Arc<Look>,
    lines: usize,
}

/// What one page says of itself.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Running {
    /// Its number as it is printed.
    pub page: String,
    pub pages: usize,
    /// The elements it stands under, by how deep their names are.
    pub under: [Option<usize>; DEEP],
}

impl Words {
    pub fn new(said: &str, design: &Design, of: &BoxDesign, about: &About) -> Arc<Words> {
        let mut style = design.paragraph(STYLE, 0, &[]);
        super::settings::over(&mut style, &of.style);
        if let Some(language) = &about.language {
            style.entry("language").or_insert_with(|| language.as_str().into());
        }
        let mut parts = Vec::new();
        let mut rest = said;
        let words = |of: &str| Part::Words(Sign::words(of, about.language.as_deref()));
        while let Some(begin) = rest.find('{') {
            let Some(end) = rest[begin..].find('}').map(|n| begin + n) else { break };
            let deep = |name: &str| name.parse().ok().filter(|n| (1..=DEEP).contains(n));
            let field = match rest[begin + 1..end].trim() {
                "page" => Some(Part::Page),
                "pages" => Some(Part::Pages),
                "title" => Some(Part::Title),
                "subtitle" => Some(Part::Subtitle),
                "author" => Some(Part::Author),
                "name" => Some(Part::Name(None)),
                "number" => Some(Part::Number(None)),
                said => said
                    .strip_prefix("name-")
                    .and_then(deep)
                    .map(|n| Part::Name(Some(n)))
                    .or_else(|| said.strip_prefix("number-").and_then(deep).map(|n| Part::Number(Some(n)))),
            };
            // What is no field is words.
            let to = if field.is_some() { begin } else { end + 1 };
            if to > 0 {
                parts.push(words(&rest[..to]));
            }
            parts.extend(field);
            rest = &rest[end + 1..];
        }
        if !rest.is_empty() {
            parts.push(words(rest));
        }
        Arc::new(Words { parts, look: Arc::new(design.look(&style)), lines: said.lines().count().max(1) })
    }

    /// How high they are, a line for each that was written.
    pub fn height(&self) -> f64 {
        let (up, down) = letters::reach(&self.look);
        up + down + (self.lines - 1) as f64 * self.look.line_spacing
    }

    /// What they say on a page; nothing where its fields do.
    pub(super) fn said(&self, flow: &Flow, page: &Page, running: &Running) -> Option<String> {
        let about = &flow.read.about;
        let element = |deep: &Option<usize>| match deep {
            None => page.on,
            Some(deep) => running.under[deep - 1],
        };
        let element = |deep: &Option<usize>| flow.read.elements.get(element(deep)?);
        let mut out = String::new();
        let (mut fields, mut some) = (false, false);
        for part in &self.parts {
            let said = match part {
                Part::Words(words) => {
                    out.push_str(words);
                    continue;
                }
                Part::Page => running.page.clone(),
                Part::Pages => running.pages.to_string(),
                Part::Title => about.title.clone(),
                Part::Subtitle => about.subtitle.clone(),
                Part::Author => about.authors.clone(),
                Part::Name(deep) => element(deep).map(|e| e.name.clone()).unwrap_or_default(),
                Part::Number(deep) => element(deep).and_then(|e| e.number.clone()).unwrap_or_default(),
            };
            fields = true;
            some |= !said.trim().is_empty();
            out.push_str(said.trim());
        }
        (some || !fields).then_some(out)
    }

    /// The words on a page with their lines, each with where it stands under
    /// the top of a room so wide.
    pub fn set(&self, flow: &Flow, page: &Page, running: &Running, width: f64) -> Option<(Measured, Vec<(f64, Line)>)> {
        let said = self.said(flow, page, running)?;
        let mut ready = Ready::new(self.look.clone());
        ready.words(&said, &self.look, 0);
        let set = Measured::new(ready.done());
        let rooms = [Room { x: 0.0, width }];
        let want = Want { start: 0, first: Some(0.0), carry: Default::default(), rooms: &rooms, whole: &[] };
        let up = letters::reach(&self.look).0;
        let at = |n: usize| up + n as f64 * self.look.line_spacing;
        let lines = set.lines(&want).iter().enumerate().map(|(n, line)| (at(n), *line)).collect();
        Some((set, lines))
    }
}

/// What every page says of itself.
pub fn of(flow: &Flow, pages: &[Page], design: &Design) -> Vec<Running> {
    let read = &flow.read;
    let all = design.uses.get(ALL);
    let mut form = Sign::read(all.and_then(|u| u.numbers.as_deref()).unwrap_or("1"), None);
    let mut number = all.and_then(|u| u.count).unwrap_or(1);
    // The elements with a name that stand in the running text, by where they begin.
    let mut coming = read
        .elements
        .iter()
        .enumerate()
        .filter(|(_, e)| e.level > 0 && !e.name.is_empty())
        .filter(|(_, e)| read.items.get(e.items.start).is_none_or(|i| i.lane == Lane::Text || e.pages.is_some()))
        .peekable();
    let mut under = [None; DEEP];
    let mut out = Vec::with_capacity(pages.len());
    for page in pages {
        if page.opens
            && let Some(own) = page.on.and_then(|n| read.elements[n].pages.as_ref())
        {
            number = own.count.unwrap_or(number);
            if let Some(example) = &own.numbers {
                form = Sign::read(example, None);
            }
        }
        // The first so deep that begins here holds for the page, the last for those after it.
        let mut here = under;
        let mut begun = [false; DEEP];
        while let Some((n, element)) = coming.next_if(|(_, e)| e.items.start < page.next.at.item) {
            let deep = usize::from(element.level).min(DEEP) - 1;
            under[deep] = Some(n);
            under[deep + 1..].fill(None);
            if !begun[deep] {
                here[deep] = Some(n);
                for further in deep + 1..DEEP {
                    if !begun[further] {
                        here[further] = None;
                    }
                }
                begun[deep] = true;
            }
        }
        out.push(Running { page: form.write(&[number]).whole, pages: pages.len(), under: here });
        number += 1;
    }
    out
}
