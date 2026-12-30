//! The design of a document read for the files that have no pages of ours.

use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};

use serde::Deserialize;
use serde_json::Value;

use super::*;
use crate::document::kinds::{self, OwnKind, Point, facts, way_of};
use crate::document::numberings::Numbered as Counted;
use crate::document::{Block, Document, Inline, NotePlace, Says, Section, term};
use crate::export::choices::{Boxes, OfPages};
use crate::export::frames::Across;
use crate::export::numbers;
use crate::export::on_pages::{Asked, Puts};
use crate::templates::kinds as parts;
use crate::written::kinds::{IN_FILES, in_files, nearest, style_name};
use glaukopis_pages::{
    BoxDesign, Carries, Design, InTexts, Look, Nearer, PageDesign, Rect, Repeated, Said, Shape, Shows, Sign, TEXT, Told,
};

/// A font so heavy is bold.
const BOLD: u16 = 600;
/// How many levels of heading the kinds of file know.
const LEVELS: u8 = 6;
/// The marks that a design says how to set.
const MARKS: [&str; 9] = ["em", "strong", "smallcaps", "underline", "strike", "sup", "sub", "code", "lead"];

/// What reads a design: it and what it needs to know of the document.
struct Reading<'a> {
    design: &'a Design,
    own: &'a [OwnKind],
    /// What is said within elements, by their ids: of a header, which is one that a box shows.
    within: &'a BTreeMap<String, Said>,
    language: Option<&'a str>,
    told: &'a [Told],
    /// The images that boxes show on every page, for a file that can have them.
    images: &'a Repeated,
}

impl Reading<'_> {
    fn said(&self, style: &str, depth: u32) -> Said {
        self.design.paragraph(style, depth, self.own)
    }

    fn look(&self, style: &str) -> Look {
        self.design.look(&self.said(style, 0))
    }

    fn set_of(&self, look: &Look) -> Set {
        let border = look
            .border
            .as_deref()
            .and_then(glaukopis_pages::hex_colour)
            .filter(|_| look.border_width > 0.0)
            .map(|colour| {
                let sides = look.border_sides.trim();
                let has = |side: &str| sides.is_empty() || sides.split_whitespace().any(|s| s == side);
                let width = look.border_width;
                Border { colour, width, top: has("top"), bottom: has("bottom"), start: has("start"), end: has("end") }
            });
        Set {
            font: look.font.family.clone(),
            size: look.size,
            line: look.line_spacing,
            bold: look.weight >= BOLD,
            italic: look.italic,
            underline: look.underline,
            strike: look.strike,
            caps: look.caps,
            colour: glaukopis_pages::hex_colour(&look.colour).unwrap_or_else(|| "#000000".into()),
            ground: look.ground.as_deref().or(look.behind.as_deref()).and_then(glaukopis_pages::hex_colour),
            border,
            inset: look.inset,
            tracking: look.tracking * look.size,
            raise: look.raise,
            // Their text runs on from one side of the spine to the other: there it is as on a page at the right.
            align: look.align.on(false),
            // All lines but the first stand further in by what hangs.
            start: look.indent_start + look.indent_hanging,
            end: look.indent_end,
            first: look.indent_first - look.indent_hanging,
            before: look.before,
            after: look.after,
            between: look.between,
            hyphenate: look.hyphenate,
            lines_apart: look.lines_apart,
            with_next: look.with_next,
            with_before: look.with_before,
            together: look.together,
            widows: look.widows,
            orphans: look.orphans,
            sign: Sign::words(&look.sign, self.language),
            sign_room: look.sign_room,
            sign_before: kinds::about_words(&look.sign_before, false, self.language),
            sign_after: kinds::about_words(&look.sign_after, true, self.language),
            run_in: look.run_in.then_some(look.run_room),
        }
    }

    fn set(&self, style: &str) -> Set {
        self.set_of(&self.look(style))
    }

    /// The sign before a paragraph of a style, as words in it.
    fn sign(&self, style: &str) -> Set {
        let mut said = self.said(style, 0);
        self.design.sign(&mut said, style, self.own);
        self.beside(&self.look(style), &said)
    }

    /// Words of which all is said in `said`, told against the text they stand in: what is as there is not said.
    fn beside(&self, text: &Look, said: &Said) -> Set {
        let (look, around) = (self.design.look(said), self.set_of(text));
        let words = self.set_of(&look);
        Set {
            font: if words.font == around.font { String::new() } else { words.font },
            size: if (words.size - around.size).abs() < 0.01 { 0.0 } else { words.size },
            colour: if words.colour == around.colour { String::new() } else { words.colour },
            ground: words.ground,
            bold: words.bold,
            italic: words.italic,
            underline: words.underline,
            strike: words.strike,
            caps: words.caps,
            tracking: words.tracking,
            raise: words.raise,
            ..Set::default()
        }
    }

    /// The sets of a kind by how deep it stands, from the first level.
    fn by_depth(&self, style: &str) -> Vec<Set> {
        (1..=u32::from(LEVELS)).map(|depth| self.set_of(&self.design.look(&self.said(style, depth)))).collect()
    }

    /// The room that is said of two styles, `attribution-after-epigraph`.
    fn follows(&self) -> Vec<Follows> {
        let of = |(name, said): (&String, &Said)| {
            let (style, after) = name.split_once("-after-")?;
            let room = said.get("between")?.as_f64()?;
            Some(Follows { style: style.to_owned(), after: after.to_owned(), room })
        };
        self.design.styles.iter().filter_map(of).collect()
    }

    /// What fills the room before the number of a page in an entry.
    fn fill(&self, style: &str, depth: u32) -> String {
        let tabs = self.design.look(&self.said(style, depth)).tabs;
        tabs.last().map(|tab| tab.fill.clone()).unwrap_or_default()
    }

    /// Words of a kind, or marked so, as they stand in the running text.
    fn words(&self, style: &str) -> Set {
        let mut said = self.said(TEXT, 0);
        self.design.words(&mut said, style, self.own);
        self.beside(&self.look(TEXT), &said)
    }

    /// What stands about the words of a kind.
    fn about_words(&self, kind: &str) -> [String; 2] {
        let [before, after] = self.design.about_words(kind, self.own);
        [(before, false), (after, true)].map(|(said, is_after)| kinds::about_words(said, is_after, self.language))
    }

    /// The style that words have in Word and Writer, made from its name here: `Heading Appendix`.
    fn word(style: &str) -> String {
        let capital = |word: &str| {
            let mut chars = word.chars();
            chars.next().map(|c| c.to_uppercase().chain(chars).collect::<String>()).unwrap_or_default()
        };
        let words = style_name(style);
        words.split(' ').map(capital).collect::<Vec<_>>().join(" ")
    }

    // ---- the pages

    fn page(&self) -> Page {
        let of = self.design.page(TEXT, false);
        let all = self.design.numbers_of_all();
        let numbers = PageNumbering {
            numbers: all.written.as_deref().map_or(Numbers::Arabic, Numbers::said),
            from: all.from,
            shown: all.shown.unwrap_or(true),
        };
        let uncounted =
            all.counted == Some(false) || self.told.iter().any(|t| t.numbers.as_ref().is_some_and(|n| !n.counted));
        Page {
            width: of.width,
            height: of.height,
            top: of.top,
            foot: of.foot,
            inner: of.inner,
            outer: of.outer,
            facing: !self.design.single,
            said: true,
            columns: self.text_box().map_or(1, |(of, _)| of.columns.max(1)),
            gap: self.text_box().map_or(0.0, |(of, _)| of.gap),
            numberings: self
                .told
                .iter()
                .filter_map(|t| t.numbers.as_ref())
                .map(|n| (Numbers::said(&n.written), n.shown))
                .fold(Vec::new(), |mut all, one| {
                    if !all.contains(&one) && one != (numbers.numbers, numbers.shown) {
                        all.push(one);
                    }
                    all
                }),
            numbers,
            uncounted,
        }
    }

    /// The box that the running text stands in on its usual pages at the right, and where it is.
    fn text_box(&self) -> Option<(BoxDesign, Rect)> {
        self.box_with(&Carries::Text)
    }

    fn box_with(&self, carries: &Carries) -> Option<(BoxDesign, Rect)> {
        let page = self.design.page(TEXT, false);
        let (_, of) = page.in_order().into_iter().find(|(_, of)| of.carries == *carries)?;
        let place = of.place(&page, false, None);
        Some((of, place))
    }

    /// Whether boxes show something on some pages of the document that the running text does not hold, but for what is
    /// alike at the head or the foot; and how many elements they show that are in no text. The name and the number of an
    /// element are of the text of a file, whatever box has them.
    fn in_boxes(&self, doc: &Document, nearer: &Nearer) -> (bool, u32) {
        let mut pages: Vec<String> = self.told.iter().flat_map(|t| t.pages.clone()).collect();
        pages.extend(self.design.pages_of(None).into_iter().map(|one| one.design));
        pages.push(TEXT.to_owned());
        // Those that single pages have of their own.
        pages.extend(
            self.design.pages.iter().filter(|(_, said)| said.contains_key("own")).map(|(name, _)| name.clone()),
        );
        pages.sort();
        pages.dedup();
        let (mut some, mut alone) = (false, BTreeSet::new());
        let mut has = |carries: &Carries, is_seen: bool| match carries {
            Carries::Text | Carries::Notes | Carries::Name | Carries::Number => {}
            Carries::Nothing => some |= is_seen,
            Carries::Figure(id) => some |= !id.is_empty(),
            Carries::Element(id) => {
                let is_it = |of: &Option<String>| of.as_ref() == Some(id);
                some |= doc.sections.iter().chain(&doc.boxed).any(|of| is_it(&of.element))
                    || doc.parts.iter().any(|part| {
                        is_it(&part.element) || part.sections.iter().any(|section| is_it(&section.element))
                    });
                alone.extend(
                    doc.boxed.iter().filter_map(|of| of.element.as_ref().filter(|other| *other == id)).cloned(),
                );
            }
        };
        for name in &pages {
            let page = self.design.page(name, false);
            for (_, of) in page.in_order() {
                if of.repeats().is_none() || self.edge_of(&of, &page, doc).is_none() {
                    has(&of.carries, of.shape == Shape::Square && (of.ground.is_some() || of.border.is_some()));
                }
            }
        }
        for one in nearer.adjusted.iter().filter(|one| one.drawn) {
            let carries = one.said.get("carries").cloned().and_then(|of| serde_json::from_value(of).ok());
            let is_seen = one.said.contains_key("ground") || one.said.contains_key("border");
            has(&carries.unwrap_or_default(), is_seen && !one.said.contains_key("shape"));
        }
        (some, alone.len() as u32)
    }

    /// A box that is alike on every page and stands elsewhere than at the head or the foot, as it hangs on the head of the
    /// page: a ground alone, or words, which are so high.
    fn elsewhere(&self, of: &BoxDesign, page: &PageDesign, left: bool, high: Option<f64>) -> Frame {
        let Rect { x, y, width, height } = of.place(page, left, high);
        let hex = |colour: &Option<String>| colour.as_deref().and_then(glaukopis_pages::hex_colour);
        let border = hex(&of.border).filter(|_| of.border_width > 0.0).map(|colour| Border {
            colour,
            width: of.border_width,
            top: true,
            bottom: true,
            start: true,
            end: true,
        });
        let room = [of.inset_top, of.inset_bottom, of.inset_start, of.inset_end];
        let line = if border.is_some() { of.border_width } else { 0.0 };
        let inset = room.map(|room| room.unwrap_or(of.inset) + line);
        let frame = Frame::of_box(width, height, inset, hex(&of.ground), border);
        Frame { across: Across::From(x), down: y, on_page: true, behind: true, ..frame }
    }

    /// Whether a box that is the same on every page stands at the head of it, 0, or at its foot, 1.
    fn edge_of(&self, of: &BoxDesign, page: &PageDesign, doc: &Document) -> Option<usize> {
        image_at_edge(of, page, false, self.images).or_else(|| {
            let texts: Vec<_> = repeated(of, &doc.boxed).collect();
            at_edge(&of.place(page, false, Some(self.high(of, &texts)?)), page)
        })
    }

    /// How high the words are that a box shows alike on every page.
    fn high(&self, of: &BoxDesign, texts: &[(&str, &[Inline])]) -> Option<f64> {
        let (kind, _) = texts.first()?;
        Some(self.look_in(of, kind).line_spacing * texts.len() as f64)
    }

    /// How a paragraph of a kind looks in a box that shows an element alike on every page.
    fn look_in(&self, of: &BoxDesign, kind: &str) -> Look {
        self.design.in_box(of, kind, self.own, of.repeats().and_then(|id| self.within.get(id)))
    }

    /// What the boxes of a page have at its head, and at its foot, of what is the same on every page that has them.
    fn margins(&self, name: &str, left: bool, doc: &Document) -> [Placed; 2] {
        let page = self.design.page(name, left);
        let mut out = [Placed::default(), Placed::default()];
        // What stands at each, from the left.
        let mut found: Vec<(usize, u8, f64, Vec<Item>)> = Vec::new();
        for (_, of) in page.in_order() {
            if let Some(at) = image_at_edge(&of, &page, left, self.images) {
                out[at].sides.pictures.extend(self.images.flat(&of, &page, left));
                continue;
            }
            if let Some(flat) = self.images.flat(&of, &page, left) {
                out[0].sides.elsewhere.push(flat);
                continue;
            }
            let is_seen = of.shape == Shape::Square && (of.ground.is_some() || of.border.is_some());
            if of.carries == Carries::Nothing && is_seen {
                out[0].sides.frames.push((self.elsewhere(&of, &page, left, None), Vec::new()));
                continue;
            }
            let texts: Vec<_> = repeated(&of, &doc.boxed).collect();
            let Some(((kind, _), high)) = texts.first().zip(self.high(&of, &texts)) else { continue };
            let look = self.look_in(&of, kind);
            let rect = of.place(&page, left, Some(high));
            let items = self.items(texts.iter().map(|(_, content)| *content), doc);
            if items.is_empty() {
                continue;
            }
            let Some(at) = at_edge(&rect, &page) else {
                out[0].sides.frames.push((self.elsewhere(&of, &page, left, Some(high)), items));
                continue;
            };
            let spine = if left { page.outer } else { page.inner };
            let wide = (page.width - page.inner - page.outer).max(1.0);
            let where_ = match look.align.on(left) {
                Align::Start | Align::Justified => rect.x,
                Align::Middle => rect.x + rect.width / 2.0,
                Align::End | Align::Outer => rect.x + rect.width,
            };
            let part = (where_ - spine) / wide;
            let side = match part {
                p if p < 0.25 => 0,
                p if p > 0.75 => 2,
                _ => 1,
            };
            found.push((at, side, where_, items));
            out[at].set.get_or_insert_with(|| self.set_of(&look));
            out[at].away.get_or_insert(if at == 0 { rect.y } else { page.height - rect.foot() });
        }
        found.sort_by(|a, b| a.2.total_cmp(&b.2));
        for (at, side, _, items) in found {
            let sides = &mut out[at].sides;
            let side =
                [&mut sides.left, &mut sides.center, &mut sides.right].into_iter().nth(side.into()).expect("three");
            if !side.is_empty() {
                side.push(Item::Words("\u{2003}".into()));
            }
            side.extend(items);
        }
        out
    }

    /// The words of some paragraphs one after another, with the fields in them: of a paragraph in which all fields come to
    /// nothing, nothing.
    fn items<'b>(&self, texts: impl Iterator<Item = &'b [Inline]>, doc: &Document) -> Vec<Item> {
        // A number before a name is that of the name, which has it before it.
        let level = |of: &str| match of.parse::<u8>() {
            Ok(n) => n,
            Err(_) => self.division_level(of),
        };
        let first = || doc.authors().next();
        let identifier = |name: &str| doc.identifiers.get(name).cloned().unwrap_or_default();
        let mut out: Vec<Item> = Vec::new();
        for content in texts {
            let mut here: Vec<Item> = Vec::new();
            let (mut fields, mut some, mut skip) = (false, false, false);
            for one in content {
                let words = match one {
                    Inline::Text { text, .. } if std::mem::take(&mut skip) && text.trim().is_empty() => continue,
                    Inline::Text { text, .. } => text.clone(),
                    Inline::Break => " ".to_owned(),
                    Inline::Field { says, of, before, after, .. } => {
                        (fields, skip) = (true, false);
                        let of = of.as_deref().map(str::trim).filter(|of| !of.is_empty());
                        let known = match says {
                            Says::Title => doc.title_plain(),
                            Says::Subtitle => doc.subtitle.clone().unwrap_or_default(),
                            Says::Author => doc.authors().map(|a| a.name.trim()).collect::<Vec<_>>().join(", "),
                            Says::Date => doc.date.clone().unwrap_or_default(),
                            Says::Place => identifier("place"),
                            Says::Publisher => identifier("publisher"),
                            Says::Edition => identifier("edition"),
                            Says::Isbn => identifier("isbn"),
                            Says::Doi => identifier("doi"),
                            Says::Affiliation => first().and_then(|a| a.affiliation.clone()).unwrap_or_default(),
                            Says::Email => first().and_then(|a| a.email.clone()).unwrap_or_default(),
                            Says::Page | Says::Pages | Says::Name => {
                                some = true;
                                here.push(match says {
                                    Says::Page => Item::Page,
                                    Says::Pages => Item::Pages,
                                    _ => Item::Name(of.map_or(1, level).clamp(1, LEVELS)),
                                });
                                continue;
                            }
                            Says::Number => {
                                skip = true;
                                continue;
                            }
                            Says::Count | Says::Next | Says::Previous | Says::Notes => continue,
                        };
                        let known = known.trim();
                        some |= !known.is_empty();
                        if known.is_empty() { String::new() } else { format!("{before}{known}{after}") }
                    }
                    _ => continue,
                };
                match here.last_mut() {
                    Some(Item::Words(before)) => before.push_str(&words),
                    _ if words.is_empty() => {}
                    _ => here.push(Item::Words(words)),
                }
            }
            // What has no words but spaces says nothing.
            let blank = here.iter().all(|item| matches!(item, Item::Words(words) if words.trim().is_empty()));
            if blank || fields && !some {
                continue;
            }
            if !out.is_empty() {
                out.push(Item::Words("\u{2003}".into()));
            }
            out.extend(here);
        }
        out
    }

    /// How deep the names of a level stand in the document, or would: by its place among the levels.
    fn division_level(&self, name: &str) -> u8 {
        let is = |told: &&Told| told.is.as_deref() == Some(name);
        self.told.iter().find(is).map_or_else(
            || self.design.levels.iter().position(|level| level == name).map_or(1, |at| at as u8 + 1),
            |told| told.level,
        )
    }

    fn margin(&self, at: usize, names: &PageNames, doc: &Document) -> Margin {
        let of = |name: &str, left: bool| self.margins(name, left, doc)[at].clone();
        let right = of(TEXT, false);
        let left = if self.design.single { right.clone() } else { of(TEXT, true) };
        let first = names.first.as_deref().map_or_else(|| right.clone(), |name| of(name, false));
        let opener = names.opener.as_deref().map_or_else(|| right.clone(), |name| of(name, false));
        let all = [&right, &left, &first, &opener];
        let set = all.iter().find_map(|p| p.set.clone()).unwrap_or_else(|| self.set("running"));
        let away = all.iter().find_map(|p| p.away).unwrap_or(36.0).max(0.0);
        Margin { right: right.sides, left: left.sides, first: first.sides, opener: opener.sides, set, away }
    }

    // ---- what hangs

    fn hung(&self, style: &str, caption: &str, word: &str) -> Hung {
        let said = self.said(style, 0);
        let (look, stands) = (self.design.look(&said), self.design.standing(&said));
        Hung {
            stand: match look.align {
                Align::Start => Stand::Left,
                Align::Middle | Align::Justified => Stand::Center,
                Align::End | Align::Outer => Stand::Right,
            },
            around: stands.has_text_beside(),
            before: look.before,
            after: look.after,
            caption_over: stands.has_caption_over(),
            caption_room: stands.caption_room,
            caption: Set { sign: String::new(), ..self.set(caption) },
            called: term(self.language, word),
            gathered: false,
            gathered_title: String::new(),
        }
    }

    fn ruled(&self) -> Ruled {
        let of = self.design.ruled(&self.said("table", 0));
        Ruled {
            top: of.has("top"),
            head: of.has("head"),
            foot: of.has("foot"),
            rows: of.has("rows"),
            columns: of.has("columns"),
            sides: of.has("sides"),
            line_width: of.line_width,
            outer_width: of.outer_width,
            line_colour: glaukopis_pages::hex_colour(&of.line_colour).unwrap_or_else(|| "#000000".into()),
            cell_room: of.cell_room,
            cell_sides: of.cell_sides,
            head_ground: of.head_ground.as_deref().and_then(glaukopis_pages::hex_colour),
            other_ground: of.other_ground.as_deref().and_then(glaukopis_pages::hex_colour),
            cell: self.set("cell"),
            head_cell: self.set("cell-head"),
        }
    }

    /// How the numbers of each numbering look that stand in the text.
    fn numbered_by(&self, counted: &Counted) -> BTreeMap<String, Numbered> {
        let one = |(n, style): (usize, String)| {
            let of = &counted.numberings()[n];
            let said = |style: &str| {
                let mut said = self.said(TEXT, 0);
                self.design.lay(&mut said, style);
                let own = of.look.iter().filter(|(_, value)| !value.is_null());
                said.extend(own.map(|(name, value)| (name.clone(), value.clone())));
                said
            };
            let margin = said("number-margin");
            let numbered = Numbered {
                style,
                set: self.beside(&self.look(TEXT), &said("number-text")),
                margin_set: self.beside(&self.look(TEXT), &margin),
                of: of.clone(),
                gap: of.distance.unwrap_or_else(|| self.design.look(&margin).sign_room),
                reaches: counted.texts().iter().any(|text| text.reaching.contains(&n)),
            };
            (counted.key(n).to_owned(), numbered)
        };
        numbers::styles(counted).into_iter().enumerate().map(one).collect()
    }

    /// The number of something, by the label that the lists go by.
    fn labelled(&self, of: Written) -> Written {
        Written { label: label_of(&of.label, self.language), ..of }
    }

    // ---- kinds and texts

    /// The kinds of the document, and beside them what every text has, for the files that are not for Word and Writer: how
    /// each is put there, and what its style is called, is said by the ids that these files know (`written/kinds.rs`).
    fn kinds(&self) -> HashMap<String, Kind> {
        let mut out = HashMap::new();
        let mut taken: Vec<String> = IN_FILES.iter().map(|known| known.style.to_lowercase()).collect();
        let of_every_text = IN_FILES.iter().map(|known| known.id).filter(|id| kinds::is_of_any_text(id, self.own));
        let own = self.own.iter().map(|kind| kind.id.as_str()).filter(|id| !id.trim().is_empty());
        for id in of_every_text.chain(own) {
            if out.contains_key(id) {
                continue;
            }
            let known = in_files(id);
            let said = own_kind(id, self.own);
            let family = said.map(|kind| kind.family).or(known.map(|known| known.family)).unwrap_or_default();
            let style = match (known, said) {
                (None, Some(kind)) => {
                    let (name, mut n) = (style_name(&kind.name), 1);
                    let mut style = name.clone();
                    while taken.contains(&style.to_lowercase()) {
                        n += 1;
                        style = format!("{name} {n}");
                    }
                    taken.push(style.to_lowercase());
                    style
                }
                (known, _) => known.map_or_else(String::new, |known| known.style.to_owned()),
            };
            let (nearest, facts) = (nearest(id, self.own), facts(id, self.own));
            let kind = Kind {
                family,
                group: if family == Family::Words { "words" } else { nearest.group },
                words: family == Family::Paragraph && nearest.words,
                base: nearest.id,
                unprinted: facts.unprinted,
                as_written: facts.as_written,
                style,
                style_of_words: String::new(),
                words_set: Set::default(),
                set: match family {
                    Family::Paragraph => self.set(id),
                    Family::Words => self.words(id),
                },
                about_words: self.about_words(id),
                own: known.is_none(),
            };
            out.insert(id.to_owned(), kind);
        }
        out
    }

    /// The kinds that the document has, for Word and Writer, each by its own name; beside them the points of a list and the
    /// captions, which every text has. `used` is of which kinds there are paragraphs, and words. One that was made already,
    /// for another chapter, is the same where it has the same name and looks the same.
    fn kinds_of_document(&self, list: &[OwnKind], used: &Used, made: &mut Made) -> HashMap<String, Kind> {
        let mut out = HashMap::new();
        for k in list.iter().filter(|k| !k.id.trim().is_empty()) {
            if out.contains_key(&k.id) {
                continue;
            }
            let (set, words_set, about_words) = (self.set(&k.id), self.words(&k.id), self.about_words(&k.id));
            let is_same = |(id, name, kind): &&(String, String, Kind)| {
                let is_as_set = kind.set == set && kind.words_set == words_set && kind.about_words == about_words;
                *id == k.id && *name == k.name && is_as_set
            };
            if let Some((_, _, kind)) = made.kinds.iter().find(is_same) {
                out.insert(k.id.clone(), kind.clone());
                continue;
            }
            let base = rests_on(&k.id, self.own);
            let facts = facts(&k.id, self.own);
            let (paragraphs, words) = (used.paragraphs.contains(&k.id), used.words.contains(&k.id));
            let of_words = k.family == Family::Words;
            let has_style = paragraphs || !of_words && !words;
            let has_words = words || of_words && !paragraphs;
            // One name serves one of the two, as Word has no two styles of one name.
            let name = free_name(style_name(if k.name.trim().is_empty() { &k.id } else { &k.name }), &mut made.taken);
            let style_of_words = match (has_words, has_style) {
                (true, true) => format!("{name} Char"),
                (true, false) => name.clone(),
                _ => String::new(),
            };
            let kind = Kind {
                family: k.family,
                group: if facts.point.is_some() { "list" } else { "none" },
                words: has_words,
                base,
                unprinted: facts.unprinted,
                as_written: facts.as_written,
                style: if has_style { name } else { String::new() },
                style_of_words,
                words_set,
                set,
                about_words,
                own: true,
            };
            made.kinds.push((k.id.clone(), k.name.clone(), kind.clone()));
            out.insert(k.id.clone(), kind);
        }
        out
    }

    /// What every text has beside the kinds of its document: points of lists, captions, and what a caption begins with.
    fn of_every_text(&self) -> HashMap<String, Kind> {
        let one = |id: &'static str, style: &str, of_words: &str| {
            let kind = Kind {
                family: if of_words.is_empty() { Family::Paragraph } else { Family::Words },
                group: if style.is_empty() && of_words.is_empty() { "list" } else { "none" },
                words: false,
                base: id,
                unprinted: false,
                as_written: false,
                style: style.to_owned(),
                style_of_words: of_words.to_owned(),
                words_set: self.words(id),
                set: self.set(id),
                about_words: self.about_words(id),
                own: false,
            };
            (id.to_owned(), kind)
        };
        let points = [Point::Sign, Point::Number, Point::Tick].map(|point| one(point.kind(), "", ""));
        let captions = [
            one(kinds::CAPTION, "Caption", ""),
            one(kinds::TABLE_CAPTION, "Table Caption", ""),
            one(kinds::CAPTION_NUMBER, "", "Caption Number"),
        ];
        points.into_iter().chain(captions).collect()
    }

    /// The styles that the text of elements has, by the parts of the design
    /// that say one: what a kind of part is called in Word and Writer, where it is one.
    fn texts<'a>(&self, of: impl Iterator<Item = &'a str>) -> BTreeMap<String, TextStyle> {
        let word = |style: &str| parts::entry_of(style).map_or_else(|| Self::word(style), |e| e.style.to_owned());
        of.map(|style| (style.to_owned(), TextStyle { word: word(style), set: self.set(style) })).collect()
    }

    // ---- names

    /// The styles of the names that the document has, and the usual ones of the levels that have none.
    fn names(&self, told: &[Told]) -> Vec<Name> {
        let mut out = Vec::new();
        for level in 1..=LEVELS {
            let mut styles: Vec<(&str, u32)> = Vec::new();
            // Those of the text count before those of a preface or an appendix, however many there are.
            for t in told.iter().filter(|t| t.level.clamp(1, LEVELS) == level) {
                let Some(style) = t.style.as_deref() else { continue };
                let worth = if t.other { 1 } else { 10_000 };
                match styles.iter_mut().find(|(s, _)| *s == style) {
                    Some((_, count)) => *count += worth,
                    None => styles.push((style, worth)),
                }
            }
            // The one that most are in, and of two the one that comes first; what stands under parts is as the rest.
            let usual = self.design.at_depth("heading", u32::from(level));
            let most = styles.iter().map(|s| s.1).max().unwrap_or(0);
            let first = styles.iter().find(|s| s.1 == most).map_or(usual.as_str(), |s| s.0).to_owned();
            let others = styles.iter().map(|s| s.0.to_owned()).filter(|style| *style != first).collect::<Vec<_>>();
            for (n, style) in std::iter::once(first).chain(others).enumerate() {
                let said = self.name_said(&style, level);
                let look = self.design.look(&said);
                let mut signed = said.clone();
                self.design.sign(&mut signed, &style, self.own);
                out.push(Name {
                    word: if n == 0 { format!("Heading {level}") } else { self.name_word(&style, level) },
                    level,
                    usual: n == 0,
                    set: Set { sign: String::new(), ..self.set_of(&look) },
                    number: self.beside(&look, &signed),
                    number_room: look.sign_room,
                    // Where the level of the names says how the number stands, that holds; else the style.
                    number_over: told
                        .iter()
                        .find_map(|t| t.number_over.filter(|_| t.style.as_deref() == Some(style.as_str())))
                        .unwrap_or(look.sign_over),
                    numbered: look.numbered,
                    style,
                });
            }
        }
        out
    }

    /// What is said of the names in a style that stand so deep. Depth is
    /// nothing to one that a part or a division has for its names, but where
    /// there are styles of it for depths, as of the usual ones (`heading_style` of the pages).
    fn name_said(&self, style: &str, level: u8) -> Said {
        let depth = u32::from(level);
        let of_depth = style
            .rsplit_once('-')
            .filter(|(of, n)| n.parse::<u32>().is_ok() && self.design.at_depth(of, depth) == style);
        match of_depth {
            Some((of, _)) => self.said(of, depth),
            None if style == "heading" => self.said(style, depth),
            None => self.said(style, 0),
        }
    }

    /// What a style of names is called beside *Heading 1*: one that stands at several levels has those in its name.
    fn name_word(&self, style: &str, level: u8) -> String {
        let word = Self::word(style);
        // `Heading 3` is what is usual at the third level, wherever this stands.
        let usual = word.strip_prefix("Heading ").is_some_and(|n| n.parse::<u8>().is_ok());
        match (usual, level) {
            (true, _) => format!("{word} At {level}"),
            (false, 1) => word,
            (false, _) => format!("{word} {level}"),
        }
    }
}

/// The names that other styles than those of kinds have in Word and Writer, in small letters.
const TAKEN: [&str; 45] = [
    "normal",
    "standard",
    "compact",
    "title",
    "subtitle",
    "author",
    "affiliation",
    "role",
    "date",
    "half title",
    "table of figures",
    "figure",
    "figure left",
    "figure right",
    "equation",
    "numbered equation",
    "table",
    "table text",
    "table contents",
    "table heading",
    "layout",
    "bibliography",
    "footnote",
    "footnote text",
    "footnote block text",
    "endnotes",
    "list paragraph",
    "list",
    "list bullet",
    "list number",
    "header",
    "footer",
    "caption",
    "table caption",
    "caption number",
    "verbatim char",
    "section number",
    "verse margin",
    "hyperlink",
    "footnote reference",
    "emphasis",
    "strong emphasis",
    "source text",
    "superscript",
    "subscript",
];
/// And how those begin of which there are several.
const TAKEN_FROM: [&str; 6] = ["heading ", "toc ", "contents ", "number ", "highlight ", "gk"];

/// A name that no other style has: the name itself, or with a number after it.
fn free_name(name: String, taken: &mut Vec<String>) -> String {
    let is_free = |name: &String| {
        let small = name.to_lowercase();
        // The styles for words of a kind that has paragraphs too are named after it.
        let is_of_words = small.strip_suffix(" char").is_some_and(|of| taken.iter().any(|other| other == of));
        !(taken.contains(&small)
            || is_of_words
            || TAKEN.contains(&small.as_str())
            || TAKEN_FROM.iter().any(|begins| small.starts_with(begins)))
    };
    let others = (2..).map(|n| format!("{name} {n}"));
    let mut all = std::iter::once(name.clone()).chain(others.clone()).chain(others.map(|name| format!("Kind {name}")));
    let is_begun = TAKEN_FROM.iter().any(|begins| name.to_lowercase().starts_with(begins));
    let found = if is_begun {
        all.find(|name| is_free(&format!("Kind {name}"))).map(|name| format!("Kind {name}"))
    } else {
        all.find(is_free)
    };
    let found = found.unwrap_or(name);
    taken.push(found.to_lowercase());
    found
}

/// The kind of a list by its id.
fn own_kind<'a>(id: &str, own: &'a [OwnKind]) -> Option<&'a OwnKind> {
    own.iter().find(|k| k.id == id)
}

/// What a kind of a document is, or rests on by the list of the document, of those few that some rule of these files still
/// asks for: a point of a list or a caption, which are no kinds, and a break.
fn rests_on(id: &str, own: &[OwnKind]) -> &'static str {
    const ASKED: [&str; 6] =
        [Point::Sign.kind(), Point::Number.kind(), Point::Tick.kind(), kinds::CAPTION, kinds::TABLE_CAPTION, "break"];
    way_of(id, own).find_map(|id| ASKED.into_iter().find(|asked| *asked == id)).unwrap_or(kinds::ordinary_kind())
}

/// The kinds that styles have been made for, each with its id and what the document calls it, and the names that these have.
#[derive(Default)]
struct Made {
    kinds: Vec<(String, String, Kind)>,
    taken: Vec<String>,
}

/// Of which kinds a document has paragraphs, and words.
#[derive(Debug, Default)]
struct Used {
    paragraphs: HashSet<String>,
    words: HashSet<String>,
}

impl Used {
    fn of(doc: &Document) -> Used {
        fn words(line: &[Inline], out: &mut HashSet<String>) {
            for inline in line {
                let marks = match inline {
                    Inline::Text { marks, .. }
                    | Inline::Field { marks, .. }
                    | Inline::CrossRef { marks, .. }
                    | Inline::Citation { marks, .. }
                    | Inline::Math { marks, .. }
                    | Inline::Place { marks, .. } => marks,
                    Inline::Footnote { content, .. } => {
                        words(content, out);
                        continue;
                    }
                    Inline::Break | Inline::LineMark { .. } => continue,
                };
                if let Some(kind) = marks.get("kind").and_then(|kind| kind.get("name")).and_then(Value::as_str) {
                    out.insert(kind.trim().to_owned());
                }
            }
        }
        let mut out = Used::default();
        let sections = doc.parts.iter().flat_map(|part| &part.sections).chain(&doc.sections);
        for section in sections {
            words(section.heading.as_deref().unwrap_or_default(), &mut out.words);
            crate::document::walk(
                &section.blocks,
                &mut |block| {
                    if let Block::Paragraph { name, .. } = block {
                        out.paragraphs.insert(name.clone());
                    }
                },
                &mut |line| words(line, &mut out.words),
            );
        }
        doc.parts.iter().for_each(|part| words(&part.title, &mut out.words));
        out
    }
}

/// What stands at the head or the foot of one page.
#[derive(Debug, Clone, Default)]
struct Placed {
    sides: Sides,
    set: Option<Set>,
    away: Option<f64>,
}

/// The designs of the pages that are not as the rest.
struct PageNames {
    first: Option<String>,
    opener: Option<String>,
}

impl Form {
    /// The form of a document by its design, with what is said within its
    /// elements; and what is told of every element, which is written into it
    /// (`there`, by its number) with its name left out where it is not printed. What can be
    /// counted and has no id is given one.
    pub fn of(doc: &mut Document, design: &Design, nearer: &Nearer) -> Form {
        Form::made_for(doc, design, nearer, MadeFor::default())
    }

    /// The same for the file that it is for.
    pub fn made_for(doc: &mut Document, design: &Design, nearer: &Nearer, made: MadeFor) -> Form {
        let images = made.pictures.map(|folder| Repeated::read(doc, design, nearer, folder)).unwrap_or_default();
        name_all(doc);
        let with_boxes = made.pages.is_some_and(|(_, choices)| choices.boxes != Boxes::Out);
        let (told, in_texts) = match made.word_processor {
            true if with_boxes => glaukopis_pages::told_where_written(doc, design, nearer),
            true => glaukopis_pages::told_with_kinds(doc, design, nearer),
            false => glaukopis_pages::told(doc, design, nearer),
        };
        // What boxes alone show is of the text of such a file, after all the rest, until it is taken to where it comes.
        if with_boxes {
            doc.sections.extend(doc.boxed.iter().cloned());
        }
        let counted = numbers::counted(doc, design, &told);
        let mut form = Form::told(doc, design, nearer, (&told, in_texts, &counted), &images);
        let mut puts = Puts::default();
        if let Some((pages, choices)) = made.pages {
            let is_alike = |of: &str| form.alike_on.iter().any(|other| other == of);
            let at_the_end = |key: &str| {
                let side = form.numbered_by.get(key).and_then(Numbered::side);
                matches!(side, Some(Side::Right | Side::Outer))
            };
            let is_quiet = |page: &str| {
                let speaks = |page: &str| speaks(design, page, &doc.boxed, &images);
                speaks(TEXT) && !speaks(page) && choices.edges == OfPages::Pages
            };
            let ask = Asked { is_alike: &is_alike, is_quiet: &is_quiet, at_the_end: &at_the_end };
            let (on_pages, its) = OnPages::of(doc, pages, choices, &ask);
            (form.on_pages, form.by_pages, puts) = (on_pages, true, its);
            form.has_looks_of_boxes(doc, design, nearer, pages);
        }
        form.refers = numbers::written_into(doc, &counted, &puts);
        form.theres = settle(doc, design, &told, &images);
        if made.word_processor {
            form.has_kinds_of(doc, design, nearer);
        }
        form
    }

    /// Has a style for the text in each box that hangs and says how its text looks, one for all that say the same.
    fn has_looks_of_boxes(&mut self, doc: &Document, design: &Design, nearer: &Nearer, pages: &ForFiles) {
        let images = Repeated::default();
        let r = Reading {
            design,
            own: &doc.kinds,
            within: &nearer.within,
            language: doc.language.as_deref(),
            told: &[],
            images: &images,
        };
        let mut known: Vec<(Set, String)> = Vec::new();
        for n in self.on_pages.hung.clone() {
            let of = &pages.boxes[n];
            let Shows::Element(id) = &of.shows else { continue };
            if of.look.is_empty() {
                continue;
            }
            let mut style = of.look.clone();
            let text_style = style.remove("textStyle").and_then(|name| name.as_str().map(str::to_owned));
            let there = BoxDesign { style, text_style, ..BoxDesign::default() };
            let set = r.set_of(&design.in_box(&there, kinds::ordinary_in(r.own), r.own, r.within.get(id)));
            let found = known.iter().find(|(other, _)| *other == set).map(|(_, key)| key.clone());
            let key = found.unwrap_or_else(|| {
                let nth = known.len() + 1;
                let word = if nth == 1 { "Box Text".to_owned() } else { format!("Box Text {nth}") };
                let key = format!("gk-box-{nth}");
                self.texts.insert(key.clone(), TextStyle { word, set: set.clone() });
                known.push((set, key.clone()));
                key
            });
            self.on_pages.looks.insert(n, key);
        }
    }

    /// Has the kinds that the document has in the place of those that come with the program; and those that an element has
    /// besides, which is typeset by itself too, as that one says them.
    fn has_kinds_of(&mut self, doc: &mut Document, design: &Design, nearer: &Nearer) {
        let used = Used::of(doc);
        let language = doc.language.as_deref().map(str::trim).filter(|l| !l.is_empty());
        let mut made = Made::default();
        let images = Repeated::default();
        let r = Reading { design, own: &doc.kinds, within: &nearer.within, language, told: &[], images: &images };
        self.kinds = r.kinds_of_document(&doc.kinds, &used, &mut made);
        // The ordinary kind is there whatever the document says of it: a paragraph of a kind that is not known is of it.
        if !self.kinds.contains_key(kinds::ordinary_in(&doc.kinds)) {
            let ordinary =
                OwnKind { id: kinds::ordinary_in(&doc.kinds).into(), name: "Text".into(), ..OwnKind::default() };
            self.kinds.extend(r.kinds_of_document(&[ordinary], &used, &mut made));
        }
        for (id, kind) in r.of_every_text() {
            self.kinds.entry(id).or_insert(kind);
        }
        if nearer.kinds_within.is_empty() {
            return;
        }
        // What an element has so holds in it, and in what stands under it, where that lays its own on it.
        let mut designs: Vec<Design> = vec![design.clone()];
        let mut theres = std::mem::take(&mut self.theres);
        let mut within = |element: Option<&str>, over: usize, all: &mut Vec<HashMap<String, Kind>>| {
            let Some(more) = element.and_then(|id| nearer.kinds_within.get(id)) else { return over };
            let said = serde_json::to_value(&designs[over]).unwrap_or_default();
            let Ok((its, _)) = Design::with(said, std::slice::from_ref(&more.said)) else { return over };
            let own = kinds::with_more(&doc.kinds, &more.kinds);
            let r = Reading { design: &its, own: &own, within: &nearer.within, language, told: &[], images: &images };
            all.push(r.kinds_of_document(&more.kinds, &used, &mut made));
            designs.push(its);
            all.len()
        };
        let mut all = Vec::new();
        let mut hold = |sections: &[Section], first: usize, all: &mut Vec<HashMap<String, Kind>>| {
            let mut over: Vec<(u8, usize)> = Vec::new();
            for section in sections {
                let depth = section.depth();
                over.retain(|(deep, _)| *deep < depth);
                let there = over.last().map_or(first, |of| of.1);
                // The text of a part itself is the first of its sections, and of the same element.
                let own = if depth == 0 { there } else { within(section.element.as_deref(), there, all) };
                over.push((depth, own));
                if section.there > 0 {
                    theres[section.there].kinds = own;
                }
            }
        };
        hold(&doc.sections, 0, &mut all);
        for part in &doc.parts {
            let element = Section { element: part.element.clone(), depth: 1, ..Section::default() };
            let its: Vec<Section> = std::iter::once(element)
                .chain(part.sections.iter().map(|s| Section {
                    depth: s.depth() + 2,
                    // Its own text is of the part, whose kinds it has already.
                    element: s.element.clone().filter(|_| s.depth() > 0),
                    there: s.there,
                    ..Section::default()
                }))
                .collect();
            hold(&its, 0, &mut all);
        }
        self.theres = theres;
        self.kinds_within = all;
    }

    /// The form of a document of which nothing is known but its design.
    pub fn plain() -> Form {
        Form::of(&mut Document::default(), &Design::plain(), &Nearer::default())
    }

    /// As [`Form::of`] has it, for a design as it is said.
    pub fn said(design: &Value) -> Form {
        let design = Design::deserialize(design).unwrap_or_else(|_| Design::plain());
        Form::of(&mut Document::default(), &design, &Nearer::default())
    }

    fn told(
        doc: &Document,
        design: &Design,
        nearer: &Nearer,
        (told, in_texts, counted): (&[Told], InTexts, &Counted),
        images: &Repeated,
    ) -> Form {
        let language = doc.language.as_deref().map(str::trim).filter(|l| !l.is_empty());
        let r = Reading { design, own: &doc.kinds, within: &nearer.within, language, told, images };
        let mut page = r.page();
        let first = told
            .first()
            .and_then(|t| t.pages.first().cloned())
            .or_else(|| design.pages_of(None).into_iter().next().map(|one| one.design));
        // The chapters and their like, or where there are none whatever else has a page of another design to begin on.
        let speaks = |page: &String| page != TEXT && speaks(design, page, &doc.boxed, images);
        let opens = |t: &&Told| t.pages.first().is_some_and(speaks);
        let opener = told.iter().filter(opens).find(|t| !t.other).or_else(|| told.iter().find(opens));
        let names = PageNames {
            opener: opener.and_then(|t| t.pages.first().cloned()).filter(|name| name != TEXT),
            first: first.filter(|name| name != TEXT),
        };
        let (header, footer) = (r.margin(0, &names, doc), r.margin(1, &names, doc));
        let alike_on =
            [Some(TEXT.to_owned()), names.first.clone(), names.opener.clone()].into_iter().flatten().collect();
        let (boxed, in_boxes) = r.in_boxes(doc, nearer);
        let words = header.right.frames.iter().filter(|(_, items)| !items.is_empty()).count();
        let in_heads = (words + header.right.elsewhere.len()) as u32;
        if header.is_empty() && footer.is_empty() {
            page.numbers.numbers = Numbers::Arabic;
        }

        let text = r.look(kinds::ordinary_in(r.own));
        let em = r.words("em");
        let names = r.names(told);
        let plain_numbers = {
            let signs = |name: &Name| r.design.look(&r.name_said(&name.style, name.level)).sign;
            let arabic = |level: u8| vec!["1"; usize::from(level)].join(".");
            let usual = names.iter().filter(|n| n.usual && told.iter().any(|t| t.style.as_ref() == Some(&n.style)));
            design.levels.is_empty()
                && usual.clone().next().is_some()
                && usual.clone().all(|n| n.numbered && !n.number_over && signs(n) == arabic(n.level))
                && told.iter().all(|t| t.number.is_some() == t.printed)
        };
        let notes = design.foot();
        let numbered_by = r.numbered_by(counted);
        let annotations = Annotations {
            // The right, or across from the numbers of the text that stand in a margin.
            side: numbered_by
                .values()
                .filter(|of| of.reaches)
                .find_map(Numbered::side)
                .map_or(Side::Right, Side::across),
            gap: ANNOTATIONS_GAP,
            set: r.beside(&text, &{
                let mut said = r.said(TEXT, 0);
                design.lay(&mut said, "line-margin");
                said
            }),
        };
        let reference = r.look("reference");
        let used = told.iter().filter_map(|t| t.text.as_deref());
        let bylines = told.iter().filter_map(|t| Some(t.authors.as_ref()?.style.as_str()));
        let from_parts = design.parts.values().filter_map(|part| part.text.as_deref()).filter(|text| *text != TEXT);
        Form {
            theres: vec![There::default()],
            page,
            header,
            footer,
            text: Text {
                set: r.set_of(&text),
                indent_always: text.indent_always,
                step: text.indent_step,
                underlined: em.underline && !em.italic,
            },
            names,
            plain_numbers,
            title_page: TitlePage {
                title: r.set("title-page-title"),
                subtitle: r.set("title-page-subtitle"),
                authors: r.set("title-page-authors"),
                affiliation: r.set("title-page-affiliation"),
                roles: r.set("title-page-roles"),
                date: r.set("title-page-date"),
                half_title: r.set("half-title"),
            },
            kinds: r.kinds(),
            ordinary_kind: kinds::ordinary_in(r.own).to_owned(),
            kinds_within: Vec::new(),
            texts: r.texts(from_parts.chain(used).chain(bylines).chain(["keywords"])),
            marks: MARKS.into_iter().map(|mark| (mark.to_owned(), r.words(mark))).collect(),
            annotations,
            notes: Notes {
                at_end: notes.at == NotePlace::End,
                title: Sign::words(&notes.title, language),
                set: r.set(if notes.at == NotePlace::End { "endnote" } else { "note" }),
                foot: r.set("note"),
                end: r.set("endnote"),
                call: r.words("note-call"),
                foot_number: r.sign("note"),
                end_number: r.sign("endnote"),
                before: notes.before,
                line: notes.line,
                line_width: notes.line_width,
                line_colour: glaukopis_pages::hex_colour(&notes.line_colour).unwrap_or_else(|| "#000000".into()),
                after: notes.after,
                beside: r.box_with(&Carries::Notes).zip(r.text_box()).and_then(|((_, notes), (_, text))| {
                    crate::export::choices::notes_beside(
                        &text,
                        &notes,
                        (design.page(TEXT, false).width, !design.single),
                    )
                }),
            },
            bibliography: Bibliography {
                between: reference.between.unwrap_or(reference.before.max(reference.after)),
                set: r.set_of(&reference),
                title: term(language, "document-bibliography"),
            },
            figures: Hung {
                gathered_title: term(language, "document-figures"),
                ..r.hung("figure", kinds::CAPTION, "document-figure")
            },
            tables: Hung {
                gathered_title: term(language, "document-tables"),
                ..r.hung("table", kinds::TABLE_CAPTION, "document-table")
            },
            ruled: r.ruled(),
            equation: r.set("equation"),
            equations: match r.look("equation").align {
                Align::Start => Stand::Left,
                Align::Middle | Align::Justified => Stand::Center,
                Align::End | Align::Outer => Stand::Right,
            },
            contents: r.by_depth("contents"),
            lists: r.set("list-of-figures"),
            contents_fill: (1..=u32::from(LEVELS)).map(|n| r.fill("contents", n)).collect(),
            lists_fill: r.fill("list-of-figures", 0),
            items: r.by_depth("item"),
            numbered: r.by_depth("numbered"),
            ticks: [r.set("todo").sign, r.set("todo-done").sign],
            // As deep as the levels it has go, one after another from the first; all where there are none.
            contents_depth: match design.levels.is_empty() {
                true => LEVELS,
                false => u8::try_from(design.contents.depth(&design.levels)).unwrap_or(LEVELS).clamp(1, LEVELS),
            },
            follows: r.follows(),
            things: in_texts.things.into_iter().map(|(id, of)| (id, r.labelled(of))).collect(),
            fields: in_texts.fields,
            refers: HashMap::new(),
            numbered_by,
            counted_by: None,
            plain: false,
            boxed,
            in_boxes,
            in_heads,
            alike_on,
            by_pages: false,
            on_pages: OnPages::default(),
        }
    }
}

/// The label of what a count counts: `figure` and `table` for what the program calls so in the language of the
/// document, by which the lists of those find it, and else what the writer calls it.
fn label_of(called: &str, language: Option<&str>) -> String {
    let own = ["figure", "table"].into_iter().find(|label| Sign::words(&format!("@{label}"), language) == called);
    own.unwrap_or(called).to_owned()
}

/// Shows every field in a line, and in the notes in it, to change it.
fn fields_in(line: &mut [Inline], show: &mut dyn FnMut(&mut String)) {
    for inline in line {
        match inline {
            Inline::Field { id, .. } => show(id),
            Inline::Footnote { content, .. } => fields_in(content, show),
            _ => {}
        }
    }
}

/// Gives an id to every element, figure, table, formula and field that has none, so that what is told of it is found;
/// and one of its own to a field that has that of another, as where an element is there twice.
fn name_all(doc: &mut Document) {
    let mut n = 0;
    let mut name = |id: &mut String| {
        if id.is_empty() {
            n += 1;
            *id = format!("gk-n-{n}");
        }
    };
    let mut seen: HashSet<String> = HashSet::new();
    let mut name_field = |id: &mut String, name: &mut dyn FnMut(&mut String)| {
        if !id.is_empty() && !seen.insert(id.clone()) {
            id.clear();
        }
        name(id);
    };
    let mut of_section = |section: &mut Section, name: &mut dyn FnMut(&mut String)| {
        if section.element.as_deref().is_none_or(str::is_empty) {
            let mut id = String::new();
            name(&mut id);
            section.element = Some(id);
        }
        fields_in(section.heading.as_deref_mut().unwrap_or_default(), &mut |id| name_field(id, name));
        crate::document::walk_mut(&mut section.blocks, &mut |block| match block {
            Block::Figure { id, .. } | Block::Equation { id, .. } => name(id),
            Block::Table(table) => name(&mut table.id),
            Block::Paragraph { content, .. } => fields_in(content, &mut |id| name_field(id, name)),
            _ => {}
        });
    };
    for part in &mut doc.parts {
        fields_in(&mut part.title, &mut |id| name(id));
        let mut own = part.element.clone().unwrap_or_default();
        name(&mut own);
        part.element = Some(own.clone());
        if let Some(first) = part.sections.first_mut().filter(|s| s.level == 0) {
            first.element = Some(own);
        }
        part.sections.iter_mut().for_each(|section| of_section(section, &mut name));
    }
    doc.sections.iter_mut().chain(&mut doc.boxed).for_each(|section| of_section(section, &mut name));
}

/// Whether something stands at the head of a page, 0, or at its foot, 1.
fn at_edge(of: &Rect, page: &PageDesign) -> Option<usize> {
    if of.foot() <= page.top + 0.01 { Some(0) } else { (of.y >= page.height - page.foot - 0.01).then_some(1) }
}

/// The paragraphs of an element that a box shows alike on every page that has it, each with its kind; none of any other.
fn repeated<'a>(of: &BoxDesign, boxed: &'a [Section]) -> impl Iterator<Item = (&'a str, &'a [Inline])> {
    let there = of.repeats().and_then(|id| boxed.iter().find(|section| section.element.as_deref() == Some(id)));
    there.into_iter().flat_map(|section| &section.blocks).filter_map(|block| match block {
        Block::Paragraph { name, content, .. } => Some((name.as_str(), content.as_slice())),
        _ => None,
    })
}

/// Where a box has an image alone that is the same on every page, the head of the page, 0, or its foot, 1.
fn image_at_edge(of: &BoxDesign, page: &PageDesign, left: bool, images: &Repeated) -> Option<usize> {
    at_edge(&images.room(of, page, left)?, page)
}

/// Whether pages of a design have something that is the same on each of them: words, or an image at their head or their
/// foot.
fn speaks(design: &Design, page: &str, boxed: &[Section], images: &Repeated) -> bool {
    let of_page = design.page(page, false);
    let boxes = design.boxes_of(page);
    boxes
        .iter()
        .any(|(_, of)| repeated(of, boxed).next().is_some() || image_at_edge(of, &of_page, false, images).is_some())
}

/// What is told of every element, with nothing first; writes the number of each into it, and leaves out the names that
/// are not printed.
fn settle(doc: &mut Document, design: &Design, told: &[Told], images: &Repeated) -> Vec<There> {
    let mut theres = vec![There::default()];
    let boxed = &doc.boxed;
    let language = doc.language.clone();
    let speaks = |page: &str| speaks(design, page, boxed, images);
    let others = speaks(TEXT);
    let told: HashMap<&str, &Told> = told.iter().rev().filter_map(|t| Some((t.element.as_deref()?, t))).collect();
    let of = |element: &Option<String>| element.as_deref().and_then(|id| told.get(id));
    let there = |t: &Told| There {
        style: t.style.clone(),
        number: t.number.clone(),
        name: Vec::new(),
        text: t.text.clone(),
        // Where no page faces another, what begins at one side begins on the next page.
        begins: t.begins.map(|begins| match begins {
            Begins::Right | Begins::Left if design.single => Begins::Page,
            begins => begins,
        }),
        quiet: others && t.pages.first().is_some_and(|page| !speaks(page)),
        opens: t.pages.first().is_some_and(|page| page != TEXT && speaks(page)),
        numbers: t.numbers.as_ref().map(PageNumbering::of),
        authors: t.authors.clone(),
        listed: t.listed.clone(),
        lists: t.lists.as_deref().map(|label| label_of(label, language.as_deref())),
        kinds: 0,
        level: t.is.is_some().then_some(t.level),
    };
    let mut one = |section: &mut Section| {
        section.there = 0;
        let Some(t) = of(&section.element) else { return };
        let there = There { name: section.heading.clone().unwrap_or_default(), ..there(t) };
        // The name of a level, or of an other part, stands at the place of its level among the levels, as its style does,
        // however deep the writer's heading was: a chapter in a book whose first level is the part is at the second.
        if let Some(level) = there.level.filter(|_| section.level > 0) {
            section.level = level;
        }
        section.there = theres.len();
        theres.push(there);
        if !t.printed && section.made.is_none() {
            section.heading = None;
        }
    };
    doc.sections.iter_mut().for_each(&mut one);
    doc.parts.iter_mut().flat_map(|part| &mut part.sections).for_each(&mut one);
    for part in &mut doc.parts {
        part.there = 0;
        if let Some(t) = of(&part.element) {
            part.there = theres.len();
            theres.push(There { name: part.title.clone(), ..there(t) });
            if !t.printed {
                part.title.clear();
            }
        }
    }
    theres
}
