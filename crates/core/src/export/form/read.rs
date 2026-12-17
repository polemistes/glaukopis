//! The design of a document read for the files that have no pages of ours.

use std::collections::{BTreeMap, HashMap};
use std::path::Path;
use std::sync::Arc;

use serde::Deserialize;
use serde_json::Value;

use super::*;
use crate::document::kinds::{self, OwnKind, facts};
use crate::document::{Block, Document, NotePlace, Section, term};
use crate::pages::adjusting::Nearer;
use crate::pages::colour;
use crate::pages::counting::Sign;
use crate::pages::design::{Design, TEXT};
use crate::pages::figure::{CaptionAt, Standing};
use crate::pages::held::Held;
use crate::pages::reading::{self, Told};
use crate::pages::settings::{Look, Said, over, read as read_said};
use crate::pages::shapes::Around;
use crate::pages::sheet::{ALL, BoxDesign, Carries, PageDesign, Rect, in_order};
use crate::pages::table;
use crate::templates::kinds as parts;

/// A font so heavy is bold.
const BOLD: u16 = 600;
/// How many levels of heading the kinds of file know.
const LEVELS: u8 = 6;
/// The marks that a design says how to set.
const MARKS: [&str; 10] = ["em", "strong", "smallcaps", "underline", "strike", "sup", "sub", "code", "refmark", "lead"];

/// What reads a design: it and what it needs to know of the document.
struct Reading<'a> {
    design: &'a Design,
    own: &'a [OwnKind],
    language: Option<&'a str>,
    told: &'a [Told],
    /// The folder of the pictures that the design holds, for a file that can have them.
    pictures: Option<&'a Path>,
}

impl Reading<'_> {
    fn said(&self, style: &str, depth: u32) -> Said {
        self.design.paragraph(style, depth, self.own)
    }

    fn look(&self, style: &str) -> Look {
        self.design.look(&self.said(style, 0))
    }

    fn set_of(&self, look: &Look) -> Set {
        let border = look.border.as_deref().and_then(colour::hex).filter(|_| look.border_width > 0.0).map(|colour| {
            let sides = look.border_sides.trim();
            let has = |side: &str| sides.is_empty() || sides.split_whitespace().any(|s| s == side);
            let width = look.border_width;
            Border { colour, width, top: has("top"), bottom: has("bottom"), start: has("start"), end: has("end") }
        });
        Set {
            font: look.font.clone(),
            size: look.size,
            line: look.line_spacing,
            bold: look.weight >= BOLD,
            italic: look.italic,
            underline: look.underline,
            strike: look.strike,
            caps: look.caps,
            colour: colour::hex(&look.colour).unwrap_or_else(|| "#000000".into()),
            ground: look.ground.as_deref().or(look.behind.as_deref()).and_then(colour::hex),
            border,
            inset: look.inset,
            tracking: look.tracking * look.size,
            raise: look.raise,
            align: look.align,
            // All lines but the first stand further in by what hangs.
            start: look.indent_start + look.indent_hanging,
            end: look.indent_end,
            first: look.indent_first - look.indent_hanging,
            before: look.before,
            after: look.after,
            between: look.between,
            hyphenate: look.hyphenate,
            with_next: look.with_next,
            together: look.together,
            widows: look.widows,
            orphans: look.orphans,
            sign: Sign::words(&look.sign, self.language),
            sign_room: look.sign_room,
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

    /// The style that words have in Word and Writer, made from its name here: `Heading Appendix`.
    fn word(style: &str) -> String {
        let capital = |word: &str| {
            let mut chars = word.chars();
            chars.next().map(|c| c.to_uppercase().chain(chars).collect::<String>()).unwrap_or_default()
        };
        let words = kinds::style_name(style);
        words.split(' ').map(capital).collect::<Vec<_>>().join(" ")
    }

    // ---- the pages

    fn page(&self) -> Page {
        let of = self.design.page(TEXT, false);
        let all = self.design.numbering.get(ALL).cloned().unwrap_or_default();
        let numbers = PageNumbering {
            numbers: all.written.as_deref().map_or(Numbers::Arabic, Numbers::said),
            from: all.from,
            shown: all.shown.unwrap_or(true),
        };
        let uncounted =
            all.counted == Some(false) || self.told.iter().any(|t| t.numbers.as_ref().is_some_and(|n| !n.counted));
        let lines = &self.design.lines;
        Page {
            width: of.width,
            height: of.height,
            top: of.top,
            foot: of.foot,
            inner: of.inner,
            outer: of.outer,
            facing: !self.design.single,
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
            lines: lines.pages.then_some((lines.every.max(1), lines.side)),
        }
    }

    /// What the boxes of a page with words of their own have at its head, and at its foot.
    fn margins(&self, name: &str, left: bool, doc: &Document) -> [Placed; 2] {
        let page = self.design.page(name, left);
        let mut out = [Placed::default(), Placed::default()];
        // What stands at each, from the left.
        let mut found: Vec<(usize, u8, f64, Vec<Item>)> = Vec::new();
        for (_, of) in in_order(page.boxes.clone()) {
            if let Some((at, held, room)) = picture_at_edge(&of, &page, left, self.pictures) {
                out[at].sides.pictures.extend(held.flat(&room, of.turn));
                continue;
            }
            let Carries::Words(words) = &of.carries else { continue };
            let look = {
                let mut said = self.said("running", 0);
                over(&mut said, &of.style);
                self.design.look(&said)
            };
            let high = look.line_spacing;
            let rect = of.place(&page, left, Some(high));
            let Some(at) = at_edge(&rect, &page) else { continue };
            let items = self.items(words, doc);
            if items.is_empty() {
                continue;
            }
            let spine = if left { page.outer } else { page.inner };
            let wide = (page.width - page.inner - page.outer).max(1.0);
            let where_ = match look.align {
                Align::Start | Align::Justified => rect.x,
                Align::Middle => rect.x + rect.width / 2.0,
                Align::End => rect.x + rect.width,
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

    /// The words of a box with the fields in them.
    fn items(&self, said: &str, doc: &Document) -> Vec<Item> {
        let mut out: Vec<Item> = Vec::new();
        let said = Sign::words(said, self.language);
        let mut rest = said.as_str();
        let mut words = String::new();
        // A number before a name is that of the name, which has it before it.
        let level = |of: &str| match of.parse::<u8>() {
            Ok(n) => n,
            Err(_) => self.division_level(of),
        };
        let mut skip = false;
        while let Some(begin) = rest.find('{') {
            let Some(end) = rest[begin..].find('}').map(|n| begin + n) else { break };
            if !std::mem::take(&mut skip) || !rest[..begin].trim().is_empty() {
                words.push_str(&rest[..begin]);
            }
            let field = rest[begin + 1..end].trim().to_owned();
            rest = &rest[end + 1..];
            let item = match field.as_str() {
                "page" => Item::Page,
                "pages" => Item::Pages,
                "title" => {
                    words.push_str(&doc.title_plain());
                    continue;
                }
                "subtitle" => {
                    words.push_str(doc.subtitle.as_deref().unwrap_or_default().trim());
                    continue;
                }
                "author" => {
                    words.push_str(&doc.authors().map(|a| a.name.trim()).collect::<Vec<_>>().join(", "));
                    continue;
                }
                "name" => Item::Name(1),
                of if of.starts_with("name-") => Item::Name(level(&of[5..]).clamp(1, LEVELS)),
                of if of.starts_with("number") => {
                    skip = true;
                    continue;
                }
                _ => continue,
            };
            if !words.is_empty() {
                out.push(Item::Words(std::mem::take(&mut words)));
            }
            out.push(item);
        }
        words.push_str(rest);
        if !words.is_empty() {
            out.push(Item::Words(words));
        }
        // What has no words but spaces says nothing.
        if out.iter().all(|item| matches!(item, Item::Words(words) if words.trim().is_empty())) {
            Vec::new()
        } else {
            out
        }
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

    fn hung(&self, style: &str, caption: &str, word: &str, labelled: &str) -> Hung {
        let said = self.said(style, 0);
        let (look, stands) = (self.design.look(&said), read_said::<Standing>(&said));
        let label = self.look(caption);
        Hung {
            stand: match look.align {
                Align::Start => Stand::Left,
                Align::Middle | Align::Justified => Stand::Center,
                Align::End => Stand::Right,
            },
            around: stands.around != Around::None,
            before: look.before,
            after: look.after,
            caption_over: stands.caption_at == CaptionAt::Over,
            caption_room: stands.caption_room,
            caption: Set { sign: String::new(), ..self.set_of(&label) },
            label: self.sign(caption),
            label_room: label.sign_room,
            label_over: label.sign_over,
            sign: label.sign.clone(),
            labelled: labelled.to_owned(),
            called: term(self.language, word),
            gathered: false,
            gathered_title: String::new(),
        }
    }

    fn ruled(&self) -> Ruled {
        let mut of: table::Ruled = read_said(&self.said(table::TABLE, 0));
        self.design.name_colour(&mut of.line_colour);
        self.design.name_ground(&mut of.head_ground);
        self.design.name_ground(&mut of.other_ground);
        let has = |line: &str| of.lines.split_whitespace().any(|l| l == line);
        Ruled {
            top: has("top"),
            head: has("head"),
            foot: has("foot"),
            rows: has("rows"),
            columns: has("columns"),
            sides: has("sides"),
            line_width: of.line_width,
            outer_width: of.outer_width,
            line_colour: colour::hex(&of.line_colour).unwrap_or_else(|| "#000000".into()),
            cell_room: of.cell_room,
            cell_sides: of.cell_sides,
            head_ground: of.head_ground.as_deref().and_then(colour::hex),
            other_ground: of.other_ground.as_deref().and_then(colour::hex),
            cell: self.set("cell"),
            head_cell: self.set("cell-head"),
        }
    }

    // ---- kinds and texts

    fn kinds(&self) -> HashMap<String, Kind> {
        let mut out = HashMap::new();
        let mut taken: Vec<String> = kinds::CATALOGUE.iter().map(|e| e.style.to_lowercase()).collect();
        let set = |id: &str, family: Family| match family {
            Family::Paragraph => self.set(id),
            Family::Words => self.words(id),
        };
        for e in kinds::CATALOGUE {
            let kind = Kind {
                family: e.family,
                group: e.group,
                counted: e.counted,
                words: e.words,
                base: e.id,
                style: e.style.to_owned(),
                set: set(e.id, e.family),
                own: false,
            };
            out.insert(e.id.to_owned(), kind);
        }
        for k in self.own.iter().filter(|k| !k.id.trim().is_empty()) {
            if out.contains_key(&k.id) {
                continue;
            }
            let (name, mut n) = (kinds::style_name(&k.name), 1);
            let mut style = name.clone();
            while taken.contains(&style.to_lowercase()) {
                n += 1;
                style = format!("{name} {n}");
            }
            taken.push(style.to_lowercase());
            let facts = facts(&k.id, self.own);
            let kind = Kind {
                family: k.family,
                group: if k.family == Family::Words { "words" } else { facts.group },
                counted: facts.counted,
                words: k.family == Family::Paragraph && facts.words,
                base: facts.base,
                style,
                set: set(&k.id, k.family),
                own: true,
            };
            out.insert(k.id.clone(), kind);
        }
        out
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
    /// (`there`) with its name left out where it is not printed. What can be
    /// counted and has no id is given one.
    pub fn of(doc: &mut Document, design: &Design, nearer: &Nearer) -> Form {
        Form::with_pictures(doc, design, nearer, None)
    }

    /// The same with the pictures that the design holds of its own, which are in this folder.
    pub fn with_pictures(doc: &mut Document, design: &Design, nearer: &Nearer, pictures: Option<&Path>) -> Form {
        name_all(doc);
        let (told, things) = reading::told(doc, design, nearer);
        let form = Form::told(doc, design, &told, things, pictures);
        settle(doc, design, &told, pictures);
        form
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
        told: &[Told],
        things: HashMap<String, Written>,
        pictures: Option<&Path>,
    ) -> Form {
        let language = doc.language.as_deref().map(str::trim).filter(|l| !l.is_empty());
        let r = Reading { design, own: &doc.kinds, language, told, pictures };
        let mut page = r.page();
        let first =
            told.first().and_then(|t| t.pages.first().cloned()).or_else(|| design.pages_of(None).into_iter().next());
        // The chapters and their like, or where there are none whatever else has a page of another design to begin on.
        let opens = |t: &&Told| t.pages.first().is_some_and(|page| page != TEXT && speaks(design, page, pictures));
        let opener = told.iter().filter(opens).find(|t| !t.other).or_else(|| told.iter().find(opens));
        let names = PageNames {
            opener: opener.and_then(|t| t.pages.first().cloned()).filter(|name| name != TEXT),
            first: first.filter(|name| name != TEXT),
        };
        let (header, footer) = (r.margin(0, &names, doc), r.margin(1, &names, doc));
        if header.is_empty() && footer.is_empty() {
            page.numbers.numbers = Numbers::Arabic;
        }

        let text = r.look(TEXT);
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
        let verse = Verse {
            every: design.lines.every.max(1),
            side: design.lines.side,
            annotations: None,
            numbers_gap: 12.0,
            annotations_gap: None,
            number: r.beside(&text, &{
                let mut said = r.said(TEXT, 0);
                design.lay(&mut said, "line-number");
                said
            }),
            margin: r.beside(&text, &{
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
            texts: r.texts(from_parts.chain(used).chain(bylines).chain(["keywords"])),
            marks: MARKS.into_iter().map(|mark| (mark.to_owned(), r.words(mark))).collect(),
            verse,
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
                line_colour: colour::hex(&notes.line_colour).unwrap_or_else(|| "#000000".into()),
                after: notes.after,
            },
            bibliography: Bibliography {
                between: reference.between.unwrap_or(reference.before.max(reference.after)),
                set: r.set_of(&reference),
                title: term(language, "document-bibliography"),
            },
            figures: Hung {
                gathered_title: term(language, "document-figures"),
                ..r.hung("figure", "caption-figure", "document-figure", &design.labels.figure)
            },
            tables: Hung {
                gathered_title: term(language, "document-tables"),
                ..r.hung(table::TABLE, "caption-table", "document-table", &design.labels.table)
            },
            ruled: r.ruled(),
            equation: r.set("equation"),
            equations: match r.look("equation").align {
                Align::Start => Stand::Left,
                Align::Middle | Align::Justified => Stand::Center,
                Align::End => Stand::Right,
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
            things,
        }
    }
}

/// Gives an id to every element, figure, table and formula that has none, so that what is told of it is found.
fn name_all(doc: &mut Document) {
    let mut n = 0;
    let mut name = |id: &mut String| {
        if id.is_empty() {
            n += 1;
            *id = format!("gk-n-{n}");
        }
    };
    let of_section = |section: &mut Section, name: &mut dyn FnMut(&mut String)| {
        if section.element.as_deref().is_none_or(str::is_empty) {
            let mut id = String::new();
            name(&mut id);
            section.element = Some(id);
        }
        crate::document::walk_mut(&mut section.blocks, &mut |block| match block {
            Block::Figure { id, .. } | Block::Equation { id, .. } => name(id),
            Block::Table(table) => name(&mut table.id),
            _ => {}
        });
    };
    for part in &mut doc.parts {
        let mut own = part.element.clone().unwrap_or_default();
        name(&mut own);
        part.element = Some(own.clone());
        if let Some(first) = part.sections.first_mut().filter(|s| s.level == 0) {
            first.element = Some(own);
        }
        part.sections.iter_mut().for_each(|section| of_section(section, &mut name));
    }
    doc.sections.iter_mut().for_each(|section| of_section(section, &mut name));
}

/// Whether something stands at the head of a page, 0, or at its foot, 1.
fn at_edge(of: &Rect, page: &PageDesign) -> Option<usize> {
    if of.foot() <= page.top + 0.01 { Some(0) } else { (of.y >= page.height - page.foot - 0.01).then_some(1) }
}

/// A picture of the design's own that a box has at the head or at the foot of
/// a page, and the room of that box.
fn picture_at_edge(
    of: &BoxDesign,
    page: &PageDesign,
    left: bool,
    pictures: Option<&Path>,
) -> Option<(usize, Arc<Held>, Rect)> {
    let held = Held::of(of, pictures)?;
    let wide = of.place(page, left, None).width;
    let room = of.place(page, left, Some(held.high(wide)));
    Some((at_edge(&room, page)?, held, room))
}

/// Whether pages of a design have something at their head or their foot: words of their own, or a picture.
fn speaks(design: &Design, page: &str, pictures: Option<&Path>) -> bool {
    let of_page = design.page(page, false);
    design.boxes_of(page).iter().any(|(_, of)| {
        matches!(of.carries, Carries::Words(_))
            || pictures.is_some() && picture_at_edge(of, &of_page, false, pictures).is_some()
    })
}

/// Writes what is told of every element into it, and leaves out the names that are not printed.
fn settle(doc: &mut Document, design: &Design, told: &[Told], pictures: Option<&Path>) {
    let speaks = |page: &str| speaks(design, page, pictures);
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
        level: t.is.is_some().then_some(t.level),
    };
    let one = |section: &mut Section| {
        let Some(t) = of(&section.element) else { return };
        section.there = There { name: section.heading.clone().unwrap_or_default(), ..there(t) };
        // The name of a level, or of an other part, stands at the place of its level among the levels, as its style does,
        // however deep the writer's heading was: a chapter in a book whose first level is the part is at the second.
        if let Some(level) = section.there.level.filter(|_| section.level > 0) {
            section.level = level;
        }
        if !t.printed && section.made.is_none() {
            section.heading = None;
        }
    };
    doc.sections.iter_mut().for_each(one);
    for part in &mut doc.parts {
        part.sections.iter_mut().for_each(one);
        if let Some(t) = of(&part.element) {
            part.there = There { name: part.title.clone(), ..there(t) };
            if !t.printed {
                part.title.clear();
            }
        }
    }
}
