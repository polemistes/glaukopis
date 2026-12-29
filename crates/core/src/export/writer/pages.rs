//! The pages of a document for Writer, and what stands over and under their
//! text.
//!
//! The running text stands on Writer's own usual page. A page that has
//! another head or foot is one of its own, which the paragraph that begins it
//! asks for (`content.rs`), and after which the usual ones go on: the first
//! of the document, one that an element of the first level begins, and one
//! that must be at the right, before which Writer leaves a page empty where
//! it has to; and one with neither, as a title page or a dedication has.

use std::collections::BTreeMap;
use std::fmt::Write as _;

use super::styles::pt;
use crate::export::form::{Form, Item, Margin, Numbers, Sides};
use crate::export::package::xml;
use glaukopis_pages::{Flat, Rect};

/// What the pages are called in the file. The first is Writer's name for the usual one.
pub const USUAL: &str = "Standard";
pub const FIRST: &str = "First_20_Page";
pub const OPENER: &str = "Opener";
pub const RIGHT: &str = "Right_20_Page";
pub const QUIET: &str = "Quiet_20_Page";
pub const QUIET_RIGHT: &str = "Quiet_20_Right_20_Page";

/// What the pages numbered in another way than those from the first are called: each page has another such, numbered
/// so, after which the usual one of them goes on. Nothing is put before the names of those numbered as the first are.
pub fn numbered(f: &Form, numbers: Numbers, shown: bool) -> String {
    let first = f.page.numbers;
    if (numbers, shown) == (first.numbers, first.shown) {
        return String::new();
    }
    format!("Numbers_20_{numbers:?}{}_20_", if shown { "" } else { "_20_Unshown" })
}

/// The name of a page among those numbered so.
pub fn named(set: &str, name: &str) -> String {
    format!("{set}{name}")
}

/// Some page has a head or a foot.
pub fn speaks(f: &Form) -> bool {
    !f.header.is_empty() || !f.footer.is_empty()
}

/// The first page has another head or foot than the rest.
pub fn first_differs(f: &Form) -> bool {
    [&f.header, &f.footer].iter().any(|margin| margin.first != margin.right)
}

/// A page that an element of the first level begins has.
pub fn opener_differs(f: &Form) -> bool {
    [&f.header, &f.footer].iter().any(|margin| margin.opener != margin.right)
}

/// How Writer writes numbers.
fn numbers(of: Numbers) -> &'static str {
    match of {
        Numbers::Arabic => "1",
        Numbers::Roman => "I",
        Numbers::RomanLower => "i",
        Numbers::Letters => "A",
        Numbers::LettersLower => "a",
    }
}

/// The style of a picture that stands where it is said on a page, behind the text.
const PICTURE: &str = "GkMark";

/// What that style says, among those that are made for the pages.
fn picture_style(f: &Form) -> String {
    let all = [&f.header, &f.footer].into_iter().flat_map(|of| [&of.right, &of.left, &of.first, &of.opener]);
    if all.clone().all(|sides| sides.pictures.is_empty()) {
        return String::new();
    }
    format!(
        "<style:style style:name=\"{PICTURE}\" style:family=\"graphic\"><style:graphic-properties \
         style:wrap=\"run-through\" style:run-through=\"background\" style:number-wrapped-paragraphs=\"no-limit\" \
         style:horizontal-pos=\"from-left\" style:horizontal-rel=\"page\" style:vertical-pos=\"from-top\" \
         style:vertical-rel=\"page\" style:flow-with-text=\"false\" fo:margin=\"0pt\" fo:padding=\"0pt\" \
         fo:border=\"none\"/></style:style>"
    )
}

/// The files of the pictures at the heads and the feet, each by the name it has in the document.
pub fn pictures(f: &Form) -> BTreeMap<String, &Flat> {
    let all = [&f.header, &f.footer].into_iter().flat_map(|of| [&of.right, &of.left, &of.first, &of.opener]);
    all.flat_map(|sides| &sides.pictures).map(|of| (format!("Pictures/{}", of.name()), of)).collect()
}

fn picture(n: usize, of: &Flat) -> String {
    let Rect { x, y, width, height } = of.room;
    format!(
        "<draw:frame draw:style-name=\"{PICTURE}\" draw:name=\"{name}-{n}\" text:anchor-type=\"paragraph\" \
         svg:x=\"{}\" svg:y=\"{}\" svg:width=\"{}\" svg:height=\"{}\" draw:z-index=\"0\"><draw:image \
         xlink:href=\"Pictures/{name}\" xlink:type=\"simple\" xlink:show=\"embed\" xlink:actuate=\"onLoad\"/>\
         <svg:desc>{}</svg:desc></draw:frame>",
        pt(x),
        pt(y),
        pt(width),
        pt(height),
        xml(&of.alt),
        name = of.name(),
    )
}

/// The three places of a head or a foot, in one paragraph, with a tab between them, the numbers of the pages so.
fn line(sides: &Sides, style: &str, numbered: Numbers) -> String {
    let format = numbers(numbered);
    let piece = |item: &Item| match item {
        Item::Page => {
            format!("<text:page-number text:select-page=\"current\" style:num-format=\"{format}\">1</text:page-number>")
        }
        Item::Pages => format!("<text:page-count style:num-format=\"{format}\">1</text:page-count>"),
        Item::Name(level) => format!("<text:chapter text:display=\"name\" text:outline-level=\"{level}\"/>"),
        Item::Words(words) => spaced(words),
    };
    let place = |items: &[Item]| items.iter().map(piece).collect::<String>();
    let all = format!("{}<text:tab/>{}<text:tab/>{}", place(&sides.left), place(&sides.center), place(&sides.right));
    let all = all.strip_suffix("<text:tab/>").unwrap_or(&all);
    let all = all.strip_suffix("<text:tab/>").unwrap_or(all);
    let shown: String = sides.pictures.iter().enumerate().map(|(n, of)| picture(n, of)).collect();
    let framed = sides.frames.iter().enumerate().map(|(n, (frame, items))| {
        let [open, close] = frame.writer_box(2_000 + n as u32);
        format!(
            "{open}<text:p text:style-name=\"{style}\">{}</text:p>{close}",
            items.iter().map(piece).collect::<String>()
        )
    });
    let shown = framed.collect::<String>() + &shown;
    format!("<text:p text:style-name=\"{style}\">{shown}{all}</text:p>")
}

/// Words with the spaces as they stand: of several, Writer reads but one.
fn spaced(words: &str) -> String {
    let mut out = String::new();
    let mut spaces = 0;
    for c in words.chars() {
        if c == ' ' {
            spaces += 1;
            continue;
        }
        space(&mut out, std::mem::take(&mut spaces));
        out.push_str(&xml(&c.to_string()));
    }
    space(&mut out, spaces);
    out
}

fn space(out: &mut String, many: usize) {
    match many {
        0 => {}
        1 => out.push_str("<text:s/>"),
        n => {
            let _ = write!(out, "<text:s text:c=\"{n}\"/>");
        }
    }
}

/// What is at the left stands at the right and the other way: at a page at the left, of what is
/// said for one at the right alone.
fn turned(sides: &Sides, wide: f64) -> Sides {
    let across = |of: &Flat| Flat { room: Rect { x: wide - of.room.x - of.room.width, ..of.room }, ..of.clone() };
    let pictures = sides.pictures.iter().map(across).collect();
    let frames = sides.frames.iter().map(|(frame, items)| (frame.turned(wide), items.clone())).collect();
    Sides {
        left: sides.right.clone(),
        center: sides.center.clone(),
        right: sides.left.clone(),
        pictures,
        frames,
        ..Sides::default()
    }
}

/// One page of the file: its name, how its head and foot are at the right and at the left, and how it is numbered.
#[derive(Clone)]
struct Page {
    name: String,
    shown: String,
    next: Option<String>,
    /// It is always at the right.
    right: bool,
    header: (Sides, Sides),
    footer: (Sides, Sides),
    numbers: Numbers,
}

impl Page {
    fn layout(&self, f: &Form) -> String {
        let page = &f.page;
        // The margin of Writer's page goes to the head where there is one, and what is left to the text is a room
        // under it.
        let margin = |margin: &Margin, sides: &(Sides, Sides), whole: f64, which: &str, side: &str| {
            if sides.0.shows_nothing() && sides.1.shows_nothing() {
                return (whole, format!("<style:{which}-style/>"));
            }
            let high = margin.set.line.max(margin.set.size).max(1.0);
            let away = margin.away.min(whole - high).max(0.0);
            let room = (whole - away - high).max(0.0);
            let style = format!(
                "<style:{which}-style><style:header-footer-properties svg:height=\"{}\" fo:margin-left=\"0pt\" \
                 fo:margin-right=\"0pt\" fo:margin-{side}=\"{}\" style:dynamic-spacing=\"false\"/></style:{which}-style>",
                pt(high + room),
                pt(room)
            );
            (away, style)
        };
        let (top, header) = margin(&f.header, &self.header, page.top, "header", "bottom");
        let (foot, footer) = margin(&f.footer, &self.footer, page.foot, "footer", "top");
        let usage = match (self.right, page.facing) {
            (true, _) => " style:page-usage=\"right\"",
            (_, true) => " style:page-usage=\"mirrored\"",
            _ => "",
        };
        let notes = &f.notes;
        let columns = match page.columns {
            0 | 1 => String::new(),
            n => format!("<style:columns fo:column-count=\"{n}\" fo:column-gap=\"{}\"/>", pt(page.gap)),
        };
        // Where nothing is said of the pages, their size and margins are Writer's own.
        let size = match page.said {
            true => format!(
                " fo:page-width=\"{}\" fo:page-height=\"{}\" style:print-orientation=\"{}\" fo:margin-top=\"{}\" \
                 fo:margin-bottom=\"{}\" fo:margin-left=\"{}\" fo:margin-right=\"{}\"",
                pt(page.width),
                pt(page.height),
                if page.width > page.height { "landscape" } else { "portrait" },
                pt(top),
                pt(foot),
                pt(page.inner),
                pt(page.outer),
            ),
            false => String::new(),
        };
        let line = if notes.line > 0.0 && notes.line_width > 0.0 { "solid" } else { "none" };
        format!(
            "<style:page-layout style:name=\"{layout}\"{usage}><style:page-layout-properties{size} \
             style:num-format=\"{}\" style:writing-mode=\"lr-tb\" \
             style:footnote-max-height=\"0pt\">{columns}<style:footnote-sep style:width=\"{}\" style:distance-before-sep=\"{}\" \
             style:distance-after-sep=\"{}\" style:line-style=\"{line}\" style:adjustment=\"left\" style:rel-width=\"{}%\" \
             style:color=\"{}\"/></style:page-layout-properties>{header}{footer}</style:page-layout>",
            numbers(self.numbers),
            pt(notes.line_width),
            pt(notes.before),
            pt(notes.after),
            (notes.line / page.text_width() * 100.0).round().clamp(0.0, 100.0),
            notes.line_colour,
            layout = self.layout_name(),
        )
    }

    fn layout_name(&self) -> String {
        format!("Gk{}", self.name.replace("_20_", ""))
    }

    fn master(&self, f: &Form) -> String {
        let mut s = format!("<style:master-page style:name=\"{}\"", self.name);
        if self.shown != self.name {
            let _ = write!(s, " style:display-name=\"{}\"", self.shown);
        }
        let _ = write!(s, " style:page-layout-name=\"{}\"", self.layout_name());
        if let Some(next) = &self.next {
            let _ = write!(s, " style:next-style-name=\"{next}\"");
        }
        s.push('>');
        for ((right, left), which, style) in [(&self.header, "header", "Header"), (&self.footer, "footer", "Footer")] {
            if right.shows_nothing() && left.shows_nothing() {
                continue;
            }
            let _ = write!(s, "<style:{which}>{}</style:{which}>", line(right, style, self.numbers));
            if f.page.facing && !self.right && left != right {
                let _ = write!(s, "<style:{which}-left>{}</style:{which}-left>", line(left, style, self.numbers));
            }
        }
        s.push_str("</style:master-page>");
        s
    }
}

/// How the pages are laid out, and the pages themselves.
pub fn written(f: &Form) -> (String, String) {
    // What is said of a page that is begun is said of one at the right. Where the usual pages have their
    // numbers outermost, at the one side and at the other, so has it.
    let outside = |at: &[Item]| at.contains(&Item::Page);
    let mirrored = |margin: &Margin| outside(&margin.right.right) && outside(&margin.left.left);
    let begun = |margin: &Margin, sides: &Sides| {
        let left = if mirrored(margin) { turned(sides, f.page.width) } else { sides.clone() };
        (sides.clone(), left)
    };
    let usual = |margin: &Margin| (margin.right.clone(), margin.left.clone());
    let mut pages = vec![Page {
        name: USUAL.into(),
        shown: USUAL.into(),
        next: None,
        right: false,
        header: usual(&f.header),
        footer: usual(&f.footer),
        numbers: f.page.numbers.numbers,
    }];
    for (name, shown, right, differs) in [
        (FIRST, "First Page", false, first_differs(f)),
        (OPENER, OPENER, false, opener_differs(f)),
        (RIGHT, "Right Page", true, true),
        (QUIET, "Quiet Page", false, speaks(f)),
        (QUIET_RIGHT, "Quiet Right Page", true, speaks(f)),
    ] {
        if !differs {
            continue;
        }
        let of = |margin: &Margin| match name {
            QUIET | QUIET_RIGHT => Default::default(),
            FIRST => begun(margin, &margin.first),
            _ => begun(margin, &margin.opener),
        };
        pages.push(Page {
            name: name.into(),
            shown: shown.into(),
            next: Some(USUAL.into()),
            right,
            header: of(&f.header),
            footer: of(&f.footer),
            numbers: f.page.numbers.numbers,
        });
    }
    // The same pages for each other way they are numbered from some element on; without the numbers where they are
    // not shown, also those from the first.
    let unshown = |sides: &(Sides, Sides)| (sides.0.without_page(), sides.1.without_page());
    let whole = pages.clone();
    if !f.page.numbers.shown {
        for page in &mut pages {
            (page.header, page.footer) = (unshown(&page.header), unshown(&page.footer));
        }
    }
    for &(numbers, shown) in &f.page.numberings {
        let set = numbered(f, numbers, shown);
        if set.is_empty() {
            continue;
        }
        pages.extend(whole.iter().map(|page| {
            let (header, footer) = match shown {
                true => (page.header.clone(), page.footer.clone()),
                false => (unshown(&page.header), unshown(&page.footer)),
            };
            Page {
                name: named(&set, &page.name),
                shown: format!("{} {numbers:?}{}", page.shown, if shown { "" } else { " Unshown" }),
                next: page.next.as_ref().map(|_| named(&set, USUAL)),
                numbers,
                header,
                footer,
                ..page.clone()
            }
        }));
    }
    let layouts: String = pages.iter().map(|page| page.layout(f)).collect();
    (picture_style(f) + &layouts, pages.iter().map(|page| page.master(f)).collect())
}
