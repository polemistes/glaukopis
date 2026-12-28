//! A text that is the same on every page that has its box: a header, the
//! number of the page, an image at the top of each (`same` of [`BoxDesign`]).
//!
//! It does not go on from one page to the next, and stands from its beginning
//! on each, with what its fields say there. Where no other text gives room for
//! it, it has no part in how pages are made, and a page has only its box and
//! what is in its way ([`Same`]): it is set when it is drawn, or its map asked
//! for. So one who writes in a header has no page made again, and one page more
//! at the beginning changes nothing but the numbers. Where others go round it,
//! how high it is is known when they are set, by what stands in the stead of
//! what the page says.
//!
//! It is set as a little document of its own ([`Set`]), with what the page
//! says put in as words are. A paragraph whose fields all come to nothing is
//! not printed there, whatever else is in it: the strokes about a number that
//! is not shown.

use std::borrow::Cow;
use std::collections::{HashMap, HashSet};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::{Arc, Mutex, OnceLock, PoisonError};

use super::along;
use super::filling::{GoesOn, Pouring};
use super::flow::{Flow, Rest};
use super::numbered::{self, Numbered};
use super::paging::{Holds, Maker, PageBox, Sheet, SheetBox};
use super::running::Running;
use crate::read::design::{Design, TEXT};
use crate::read::fields::Late;
use crate::read::reading::{Above, Carried, Item, Lane, Note, Read, Text, What};
use crate::read::ready::Ready;
use crate::read::shapes::Outline;
use crate::read::sheet::{BoxDesign, PageDesign};

/// How a box has a text that is the same wherever it is: which, and what it is set by.
#[derive(Debug, Clone, PartialEq)]
pub struct Same {
    /// The element that it shows, by its id.
    pub id: Arc<str>,
    pub of: Arc<BoxDesign>,
    pub page: Arc<PageDesign>,
    /// On a page at the left.
    pub left: bool,
    /// What stands in its way there.
    pub away: Arc<[Outline]>,
    /// What of the design has a part in how it is set, but for how its letters look.
    pub design: Arc<Design>,
    /// Told apart by this from what would be set otherwise, but for what is in it and in its way.
    pub mark: u64,
}

/// Such a text as it stands on one page.
#[derive(Debug)]
pub struct Set {
    /// Nothing but it, with what the page says in it.
    pub flow: Flow,
    /// Its box, as that stands there.
    pub of: PageBox,
}

/// What has a part in how such a text is set, of a design and of a box: the notes at its foot, and the lines of the text.
pub(super) fn design_for(design: &Design) -> Design {
    Design {
        colours: design.colours.clone(),
        fonts: design.fonts.clone(),
        styles: design.styles.get(TEXT).map(|said| (TEXT.to_owned(), said.clone())).into_iter().collect(),
        notes: design.notes.clone(),
        single: design.single,
        first_left: design.first_left,
        bound_right: design.bound_right,
        ..Design::default()
    }
}

/// Tells a box from every other that such a text would be set otherwise in.
pub(super) fn mark_of(of: &BoxDesign, page: &PageDesign, left: bool, design: &Design) -> u64 {
    let mut h = DefaultHasher::new();
    (serde_json::to_string(&(of, page, design)).unwrap_or_default(), left).hash(&mut h);
    h.finish()
}

impl Same {
    /// The text as it stands on a page, with what that says; nothing where nothing of it is printed there.
    pub fn set(&self, flow: &Flow, there: &PageBox, running: &Running) -> Option<Set> {
        let carried = carried_as(&flow.read, &self.id, &self.of)?;
        let own = |item: &Item| item.lane == Lane::Box(carried);
        let read = alone(&flow.read, &own, &|late| running.says(flow, late, &there.name));
        if read.items.is_empty() {
            return None;
        }
        // Of all that is measured only what this is made of is looked through: it is set for one page after another.
        let items = flow.read.items.iter().enumerate().filter(|(_, item)| own(item)).map(|(n, _)| n);
        let flow = Flow::knowing(read, &flow.measured(items));
        let maker = Maker::new(&flow, &self.design);
        let page = self.page.clone();
        let there_ = SheetBox {
            name: there.name.clone(),
            named: there.named.clone(),
            of: self.of.clone(),
            look: there.look.clone(),
            same: Some(self.mark),
            onward: Default::default(),
        };
        let sheet = Sheet { name: "".into(), page, left: self.left, boxes: Vec::new(), insets: Arc::default() };
        let loads = [Rest::start(0)];
        let how = Pouring { on: GoesOn::Not, pass: false, apart: [0.0; 2] };
        let (of, _) = maker.carried(&sheet, &there_, &loads, how, &self.away);
        let of = of.placed(&flow, self.left);
        drop(maker);
        Some(Set { flow, of })
    }

    /// Nothing of it is printed on a page for want of the number of that: the page is not counted, or its number is not
    /// shown. Not so of one that has more to say, or says no number.
    pub fn lacks_number(&self, flow: &Flow, there: &PageBox, running: &Running) -> bool {
        if running.numbered.shown && running.numbered.counted {
            return false;
        }
        let says = |late: &Late| running.says(flow, late, &there.name);
        let mut has_number = false;
        self.items(flow).all(|n| match &flow.read.items[n].what {
            What::Text(Text { ready, .. }) => {
                has_number |= ready.fields.iter().any(|field| field.of == Late::Page);
                comes_to_nothing(ready, &says)
            }
            _ => false,
        }) && has_number
    }

    /// Its box on such a page: it stands as it would with the number, and holds nothing. There it is found, and the number
    /// can be shown again.
    pub fn without_number(&self, flow: &Flow, there: &PageBox, running: &Running) -> Option<PageBox> {
        if !self.lacks_number(flow, there, running) {
            return None;
        }
        let numbered = Numbered { shown: true, counted: true, ..running.numbered.clone() };
        let page = numbered::written(&numbered.written, numbered.number);
        let with = Running { page, numbered, ..running.clone() };
        let Set { of, .. } = self.set(flow, there, &with)?;
        Some(PageBox { holds: Holds::Nothing, onward: Vec::new(), ..of })
    }

    /// What is seen of it on a page, into the stamp of that.
    pub fn stamp(&self, flow: &Flow, running: &Running, h: &mut DefaultHasher) {
        self.mark.hash(h);
        for outline in self.away.iter() {
            format!("{outline:?}").hash(h);
        }
        let mut before = None;
        for n in self.items(flow) {
            flow.keys[n].hash(h);
            // The numbers along the text of each element in it.
            let element = flow.read.items[n].place.element.as_deref();
            if before.replace(element) != Some(element)
                && let Some(numbered) = running.along.text(element)
            {
                for (steps, numbers) in numbered.by_paragraph() {
                    // At which letters of its text they stand: at which of its lines that is, is not known here, but of
                    // those of the lines of the page, which are each of a line.
                    (steps, numbers.iter().map(|one| (one.with, one.line)).collect::<Vec<_>>()).hash(h);
                    along::seen(flow, running, numbers, h);
                }
            }
            each_text(&flow.read.items[n], &mut |text| {
                // One that is not printed there may have the words of one that is.
                comes_to_nothing(&text.ready, &|late| running.says(flow, late, "")).hash(h);
                for field in &text.ready.fields {
                    (&field.range, field.with_words(running.says(flow, &field.of, ""))).hash(h);
                }
            });
        }
    }

    /// It is an image and nothing else: that is there on a page which shows no words too.
    pub fn is_image(&self, flow: &Flow) -> bool {
        let mut items = self.items(flow);
        let is_one = |n: usize| matches!(flow.read.items[n].what, What::Picture(_));
        items.next().is_some_and(is_one) && items.next().is_none()
    }

    /// The numbers of its things in the row, where it is there; with the first of two texts beside each other all of the
    /// other. Every page that has it asks for them at every change: so they are gone through from the first of them on,
    /// and nothing else of the document is.
    pub fn items<'a>(&self, flow: &'a Flow) -> impl Iterator<Item = usize> + 'a {
        let of = carried_as(&flow.read, &self.id, &self.of);
        let first = of.and_then(|of| flow.rows.carried(of));
        let from = |first: Option<usize>| std::iter::successors(first, |&n| flow.rows.after(n));
        let all = from(first).take_while(move |&n| of.is_some_and(|of| flow.read.items[n].lane == Lane::Box(of)));
        all.flat_map(move |n| {
            let other = flow.two(n).filter(|(_, two)| two.0 == n).map(|(_, two)| two.1);
            std::iter::once(n).chain(from(other))
        })
    }
}

/// Which texts that are the same on every page have room on the pages, as one goes through these. What their fields say is
/// another on each, and so may their boxes be: one is set for each that is, and it is remembered of which there is room
/// for all of it. A number is as any other with as many letters, so that a text that says the number of the page is not
/// set for every one of them.
pub(crate) struct Rooms<'a> {
    flow: &'a Flow,
    /// The things of each, by what carries it.
    things: HashMap<usize, Vec<usize>>,
}

/// So many are remembered, of all documents.
const REMEMBERED: usize = 20_000;

impl<'a> Rooms<'a> {
    pub fn new(flow: &'a Flow) -> Rooms<'a> {
        Rooms { flow, things: HashMap::new() }
    }

    /// What it is set by on a page.
    fn key(&mut self, same: &Same, running: &Running) -> u64 {
        let flow = self.flow;
        let mut h = DefaultHasher::new();
        same.mark.hash(&mut h);
        for outline in same.away.iter() {
            format!("{outline:?}").hash(&mut h);
        }
        let Some(carried) = carried_as(&flow.read, &same.id, &same.of) else { return h.finish() };
        let of_it = || {
            let items = flow.read.items.iter().enumerate();
            items.filter(|(_, item)| item.lane == Lane::Box(carried)).map(|(n, _)| n).collect()
        };
        for &n in self.things.entry(carried).or_insert_with(of_it).iter() {
            flow.keys[n].hash(&mut h);
            each_text(&flow.read.items[n], &mut |text| {
                comes_to_nothing(&text.ready, &|late| running.says(flow, late, "")).hash(&mut h);
                for field in &text.ready.fields {
                    let says = running.says(flow, &field.of, "");
                    let is_number = !says.is_empty() && says.bytes().all(|of| of.is_ascii_digit());
                    if is_number { says.len().hash(&mut h) } else { says.hash(&mut h) }
                }
            });
        }
        h.finish()
    }

    /// The text as it stands on a page; nothing where nothing of it is printed there, nor where it is known to have room
    /// and has been looked at on another (`is_looked_at`).
    pub fn set(&mut self, same: &Same, there: &PageBox, running: &Running, is_looked_at: bool) -> Option<Set> {
        // Of those that have room, whether anything of them is printed.
        static WITH_ROOM: OnceLock<Mutex<HashMap<u64, bool>>> = OnceLock::new();
        let known = || WITH_ROOM.get_or_init(Default::default).lock().unwrap_or_else(PoisonError::into_inner);
        let key = self.key(same, running);
        if known().get(&key).is_some_and(|is_printed| is_looked_at || !is_printed) {
            return None;
        }
        let set = same.set(self.flow, there, running);
        if set.as_ref().is_none_or(|set| !set.of.over) {
            let mut known = known();
            if known.len() >= REMEMBERED {
                known.clear();
            }
            known.insert(key, set.is_some());
        }
        set
    }
}

/// What a box shows of the element with an id, by its number in [`Read::carried`]: as it says of its letters, for which it
/// was read by itself.
fn carried_as(read: &Read, id: &str, of: &BoxDesign) -> Option<usize> {
    let style = of.of_text();
    let is = |carried: &Carried| carried.cargo.id() == Some(id);
    let own = read.carried.iter().position(|carried| is(carried) && carried.style == style);
    own.or_else(|| read.carried.iter().position(is))
}

/// Shows every paragraph of a thing, but for its notes.
fn each_text<'a>(item: &'a Item, show: &mut dyn FnMut(&'a Text)) {
    item.kept.iter().for_each(|item| each_text(item, show));
    match &item.what {
        What::Text(text) => show(text),
        What::Table(table) => {
            table.rows.iter().flatten().flat_map(|cell| &cell.items).for_each(|item| each_text(item, show));
        }
        What::Row(all) => all.iter().for_each(|item| each_text(item, show)),
        What::Picture(_) | What::Formula(_) | What::Break(_) | What::Opening(_) | What::Empty => {}
    }
}

/// All that the fields of a paragraph say comes to nothing on a page, so that it is not printed there.
fn comes_to_nothing<'a>(ready: &Ready, says: &dyn Fn(&Late) -> Cow<'a, str>) -> bool {
    if ready.fields.is_empty() || ready.says == Some(true) {
        return false;
    }
    let mut fields = ready.fields.iter().filter(|field| field.of.is_field()).peekable();
    let has_some = ready.says.is_some() || fields.peek().is_some();
    has_some && fields.all(|field| says(&field.of).trim().is_empty())
}

/// What a page says in a text, and what of the document goes with that.
struct Filled<'a> {
    read: &'a Read,
    says: &'a dyn Fn(&Late) -> Cow<'a, str>,
    /// The notes that are called, by their number in the document.
    notes: HashMap<usize, usize>,
    out: Vec<Note>,
}

impl Filled<'_> {
    /// A paragraph with what the page says in it; none where all that its fields say comes to nothing.
    fn text(&mut self, text: &Text) -> Option<Text> {
        if comes_to_nothing(&text.ready, self.says) {
            return None;
        }
        let mut ready = self.said(&text.ready);
        let sign = text.sign.as_ref().map(|sign| self.said(sign));
        if !ready.notes.is_empty() {
            let mut with = (*ready).clone();
            for (note, _) in &mut with.notes {
                *note = self.note(*note);
            }
            ready = Arc::new(with);
        }
        // The numbers over its lines stand with the same letters.
        let at = |of: &Above| Above { at: ready.place(text.ready.source(of.at)), ..*of };
        let above = text.above.iter().map(at).collect();
        Some(Text { ready, sign, above, ..text.clone() })
    }

    /// Some words with what the page says in them.
    fn said(&self, ready: &Arc<Ready>) -> Arc<Ready> {
        if ready.fields.is_empty() {
            return ready.clone();
        }
        Arc::new(ready.with_all_said(|late| (self.says)(late)))
    }

    fn note(&mut self, note: usize) -> usize {
        if let Some(&known) = self.notes.get(&note) {
            return known;
        }
        let there = &self.read.notes[note];
        let n = self.out.len();
        self.notes.insert(note, n);
        self.out.push(Note { text: None, at_end: None, ..there.clone() });
        self.out[n].text = there.text.as_ref().and_then(|text| self.text(text));
        n
    }

    fn item(&mut self, item: &Item) -> Option<Item> {
        let what = match &item.what {
            What::Text(text) => What::Text(self.text(text)?),
            What::Table(table) => {
                let mut table = table.clone();
                for cell in table.rows.iter_mut().flatten() {
                    cell.items = cell.items.iter().filter_map(|item| self.item(item)).collect();
                }
                What::Table(table)
            }
            What::Row(all) => What::Row(all.iter().filter_map(|item| self.item(item)).collect()),
            other => other.clone(),
        };
        let kept = item.kept.iter().map(|item| self.item(item)).collect::<Vec<_>>();
        let kept_before = kept[..item.kept_before.min(kept.len())].iter().flatten().count();
        Some(Item { what, note: None, kept: kept.into_iter().flatten().collect(), kept_before, ..item.clone() })
    }
}

/// One of the texts of a document by itself, that which has these things, with what a page says in it.
pub(super) fn alone<'a>(read: &'a Read, own: &dyn Fn(&Item) -> bool, says: &'a dyn Fn(&Late) -> Cow<'a, str>) -> Read {
    let mut pairs: HashMap<usize, usize> = HashMap::new();
    for pair in read.items.iter().filter(|item| own(item)).filter_map(|item| item.pair) {
        let next = pairs.len();
        pairs.entry(pair).or_insert(next);
    }
    let is_of = |item: &&Item| {
        own(item) || (item.lane == Lane::Right && item.pair.is_some_and(|pair| pairs.contains_key(&pair)))
    };
    let mut elements: Vec<usize> = Vec::new();
    let mut filled = Filled { read, says, notes: HashMap::new(), out: Vec::new() };
    let mut items = Vec::new();
    for item in read.items.iter().filter(is_of) {
        let Some(mut item) = filled.item(item) else { continue };
        if matches!(item.lane, Lane::Box(_)) {
            item.lane = Lane::Box(0);
        }
        item.pair = item.pair.and_then(|pair| pairs.get(&pair).copied());
        item.element = match elements.iter().position(|&n| n == item.element) {
            Some(known) => known,
            None => {
                elements.push(item.element);
                elements.len() - 1
            }
        };
        items.push(item);
    }
    let elements = elements.iter().enumerate().map(|(k, &n)| {
        let first = items.iter().position(|item| item.element == k).unwrap_or(0);
        let last = items.iter().rposition(|item| item.element == k).map_or(0, |last| last + 1);
        let of = read.elements[n].clone();
        crate::read::reading::Element { items: first..last, over: None, on: None, pages: None, design: 0, ..of }
    });
    let elements = elements.collect();
    let carried = read.items.iter().find(|item| own(item)).and_then(|item| match item.lane {
        Lane::Box(of) => Some(Carried { of: None, on: None, ..read.carried[of].clone() }),
        _ => None,
    });
    let carried = carried.into_iter().collect();
    let (asides, numbered) = (read.asides.clone(), read.numbered.clone());
    let (about, pictures) = (read.about.clone(), read.pictures.clone());
    Read { asides, numbered, about, pictures, elements, items, carried, notes: filled.out, ..Read::default() }
}

/// The elements that boxes show and that say the number of the page, by their ids.
pub(crate) fn saying_the_number(flow: &Flow) -> HashSet<&str> {
    let mut out = HashSet::new();
    for (n, item) in flow.read.items.iter().enumerate() {
        let Some(of) = flow.carried_by(n) else { continue };
        let Some(id) = flow.read.carried[of].cargo.id() else { continue };
        each_text(item, &mut |text| {
            if text.ready.fields.iter().any(|field| field.of == Late::Page) {
                out.insert(id);
            }
        });
    }
    out
}

/// Where such a text of a document stands first, by a thing of it: the page, and the box there.
pub(crate) fn first_with<'a>(
    flow: &Flow,
    pages: &'a [super::paging::Page],
    item: usize,
) -> Option<(usize, &'a PageBox)> {
    let id = flow.read.carried.get(flow.carried_by(item)?).filter(|carried| carried.same)?.cargo.id()?;
    let of = |of: &&PageBox| matches!(&of.holds, Holds::Same(same) if *same.id == *id);
    pages.iter().enumerate().find_map(|(n, page)| Some((n, page.boxes.iter().find(of)?)))
}
