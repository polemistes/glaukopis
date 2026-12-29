//! What can be chosen of a file for Word or Writer (`docs/plans/word-and-writer.md`): what of the pages goes into it.
//!
//! A file is first the text as it is written, and what is set on the pages goes into it by choice. The choices are the
//! same for both kinds of file. The form that a design is read into is read whole ([`super::form`]), and each choice lets
//! go of a part of it here, before anything is written: so whoever writes a file asks the form alone.

use std::collections::{BTreeMap, HashMap};

use serde::{Deserialize, Serialize};

use super::form::{Form, MarginNotes, Numbers, PageNumbering, Side, Sides, There};
use super::{MadeFor, Request, Target};
use crate::document::numberings::{NumberPosition, Numbers as Numbered};
use crate::document::{Document, Inline, RefForm, Says, lines_of, walk_printed};
use crate::tr;
use glaukopis_pages::Rect;

/// As the design has it, or every style by its name and nothing of how it looks.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Look {
    #[default]
    Design,
    Plain,
}

/// As on the pages, or left to Word and Writer.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum OfPages {
    #[default]
    Pages,
    None,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Columns {
    #[default]
    One,
    Pages,
}

/// The fields of Word and Writer that say the same, or the words that each says.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum FieldsAs {
    #[default]
    Fields,
    Words,
}

/// Notes that stand beside the text on the pages.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum NotesAs {
    #[default]
    Footnotes,
    Frames,
}

/// What boxes show on the pages that the running text does not hold.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Boxes {
    #[default]
    Out,
    /// Hung on the paragraph that they stand nearest to.
    Near,
    /// As paragraphs after that.
    Text,
}

/// How what stands in a margin is in the file.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Way {
    #[default]
    Out,
    Line,
    Frames,
    /// The lines are counted by Word or Writer, as they fall there.
    Counted,
}

/// Where it stands in its line.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum InLine {
    Before,
    After,
}

/// An annotation, or a number of a numbering that stands in a margin.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Beside {
    pub way: Way,
    /// Where nothing is said it is at the side of the margin that it stands in.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub place: Option<InLine>,
    /// So many spaces part it from the words; a tab where nothing is said.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub spaces: Option<u8>,
}

impl Default for Beside {
    fn default() -> Self {
        Beside { way: Way::Out, place: None, spaces: None }
    }
}

/// What is chosen. What is not said is as at first.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Choices {
    pub look: Look,
    /// The size of the pages and their margins.
    pub page: OfPages,
    /// What stands at their head and foot.
    pub edges: OfPages,
    /// Where an element begins one.
    pub breaks: OfPages,
    pub columns: Columns,
    pub fields: FieldsAs,
    pub notes: NotesAs,
    pub boxes: Boxes,
    pub annotations: Beside,
    /// The numberings that stand in a margin, by their keys in the document: what is not said of one is left out.
    pub numberings: BTreeMap<String, Beside>,
}

impl Default for Choices {
    fn default() -> Self {
        Choices {
            look: Look::default(),
            page: OfPages::default(),
            edges: OfPages::default(),
            breaks: OfPages::default(),
            columns: Columns::default(),
            fields: FieldsAs::default(),
            notes: NotesAs::default(),
            boxes: Boxes::default(),
            annotations: Beside { way: Way::Line, ..Beside::default() },
            numberings: BTreeMap::new(),
        }
    }
}

impl Choices {
    /// How the numbers of a numbering are, by its key.
    pub fn numbering(&self, key: &str) -> Beside {
        self.numberings.get(key).copied().unwrap_or_default()
    }

    /// The numbering that Word or Writer counts itself, of which there can be one: the first that is chosen so.
    pub fn counted(&self) -> Option<&str> {
        self.numberings.iter().find(|(_, of)| of.way == Way::Counted).map(|(key, _)| key.as_str())
    }
}

/// What a page has that says nothing of its size: that of a sheet of A4, by which what must have a length is given one.
const UNSAID: (f64, f64, f64) = (595.28, 841.89, 72.0);

impl Form {
    /// Lets go of what was not chosen.
    pub(super) fn chosen(&mut self, of: &Choices) {
        if of.look == Look::Plain {
            self.plain = true;
            // What is stressed is slanted, as Word and Writer have it.
            self.text.underlined = false;
            let kinds = self.kinds.values_mut().chain(self.kinds_within.iter_mut().flat_map(HashMap::values_mut));
            // A line that the writer ended is one, and nothing hangs.
            kinds.for_each(|kind| kind.set.lines_apart = false);
        }
        if of.page == OfPages::None {
            let (width, height, margin) = UNSAID;
            let page = &mut self.page;
            (page.said, page.facing) = (false, false);
            (page.width, page.height) = (width, height);
            (page.top, page.foot, page.inner, page.outer) = (margin, margin, margin, margin);
        }
        for margin in [&mut self.header, &mut self.footer] {
            margin.each(|sides| {
                let (frames, elsewhere) = (std::mem::take(&mut sides.frames), std::mem::take(&mut sides.elsewhere));
                if of.edges == OfPages::None {
                    *sides = Sides::default();
                }
                // What is alike elsewhere on every page hangs on the head of it, as a box that hangs on the text does.
                if of.boxes == Boxes::Near {
                    sides.frames = frames;
                    sides.pictures.extend(elsewhere);
                }
            });
        }
        if of.edges == OfPages::None {
            self.each_there(|there| (there.quiet, there.opens) = (false, false));
        }
        if of.breaks == OfPages::None {
            self.each_there(|there| (there.begins, there.numbers) = (None, None));
            self.page.numbers = PageNumbering { numbers: Numbers::Arabic, from: None, ..self.page.numbers };
            self.page.numberings.clear();
        }
        self.counted_by = of.counted().filter(|key| self.numbered_by.contains_key(*key)).map(str::to_owned);
        if of.columns == Columns::One {
            self.page.columns = 1;
        }
        if of.notes == NotesAs::Footnotes {
            self.notes.beside = None;
        }
        if let Some(MarginNotes { text, .. }) = self.notes.beside {
            self.notes.at_end = false;
            // The text leaves them the room that it does on the pages.
            if self.page.said {
                (self.page.inner, self.page.outer) = text;
            }
        }
    }

    fn each_there(&mut self, change: impl Fn(&mut There)) {
        self.theres.iter_mut().for_each(change);
    }
}

// ---- what there is to choose of

/// A numbering of the document whose numbers stand in a margin.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NumberingOffered {
    pub key: String,
    /// What the writer calls it; nothing where that is what it numbers.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    pub numbers: Numbered,
    pub position: NumberPosition,
}

/// Which of the choices a document has something for.
#[derive(Debug, Clone, Default, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Offered {
    pub edges: bool,
    pub breaks: bool,
    pub columns: bool,
    pub fields: bool,
    pub notes: bool,
    pub boxes: bool,
    pub annotations: bool,
    pub numberings: Vec<NumberingOffered>,
    /// The text has a field that says what the pages alone know, and that Word and Writer have none for.
    pub by_pages: bool,
}

/// Which of the choices the document of a request has something for: no pages are made for it.
pub fn offered(request: &Request) -> Offered {
    let request = request.for_readers();
    let (doc, form, _) = request.formed(MadeFor { word_processor: true, ..MadeFor::default() });
    let mut out = Offered {
        edges: !(form.header.is_empty() && form.footer.is_empty()),
        breaks: form.theres.iter().any(|there| there.begins.is_some()),
        columns: form.page.columns > 1,
        boxes: form.boxed,
        numberings: form.numbered_by.iter().filter_map(|(key, of)| of.offered(key)).collect(),
        ..Offered::default()
    };
    let mut notes = false;
    each_line(&doc, &mut |line| {
        for inline in line {
            out.fields |= matches!(inline, Inline::Field { .. } | Inline::CrossRef { form: RefForm::Page, .. });
            notes |= matches!(inline, Inline::Footnote { .. });
            out.by_pages |= matches!(inline, Inline::Field { says: Says::Next | Says::Previous | Says::Notes, .. });
        }
        out.annotations |= lines_of(line).iter().any(|line| line.mark.is_some_and(|mark| mark.margin.is_some()));
    });
    out.notes = notes && form.notes.beside.is_some();
    out
}

/// Shows every line of the text that is printed, and those of its notes.
fn each_line<'a>(doc: &'a Document, show: &mut dyn FnMut(&'a [Inline])) {
    fn with_notes<'a>(line: &'a [Inline], show: &mut dyn FnMut(&'a [Inline])) {
        show(line);
        for inline in line {
            if let Inline::Footnote { content, .. } = inline {
                with_notes(content, show);
            }
        }
    }
    for section in doc.parts.iter().flat_map(|part| &part.sections).chain(&doc.sections) {
        with_notes(section.heading.as_deref().unwrap_or_default(), show);
        walk_printed(&section.blocks, &doc.kinds, &mut |_| {}, &mut |line| with_notes(line, show));
    }
}

// ---- what is left out

/// How much was left out of a file by what was chosen.
#[derive(Debug, Default)]
pub struct LeftOut {
    pub annotations: u32,
    pub boxes: u32,
    /// By the keys of the numberings.
    pub numbers: BTreeMap<String, u32>,
    /// The numberings of lines on the page, whose numbers the pages alone know, and were not asked for.
    pub of_lines: Vec<String>,
}

impl LeftOut {
    /// What is known to be left out before anything is written: what only boxes show, and the lines as the pages have them.
    /// `lacking` are the boxes whose text is not there, where boxes are chosen.
    pub(super) fn at_once(&mut self, f: &Form, choices: &Choices, lacking: Option<u32>) {
        self.boxes += match choices.boxes {
            Boxes::Out => f.in_boxes,
            // What is alike on every page has no paragraph that it belongs to.
            Boxes::Text => f.in_heads + lacking.unwrap_or_default(),
            Boxes::Near => lacking.unwrap_or_default(),
        };
        let is_out = |key: &&String| choices.numbering(key).way == Way::Out;
        let of_page =
            f.numbered_by.iter().filter(|(_, of)| of.of.numbers == Numbered::PageLines && of.side().is_some());
        if !f.by_pages {
            self.of_lines.extend(of_page.map(|(key, _)| key).filter(is_out).cloned());
        }
    }

    /// What is said of it among the remarks. `named` is what each numbering is called, by its key.
    pub fn remarks(&self, target: Target, named: &dyn Fn(&str) -> String) -> Vec<String> {
        if !matches!(target, Target::Docx | Target::Odt) {
            return Vec::new();
        }
        let numbers =
            self.numbers.iter().map(|(key, count)| tr!("core-export-left-numbers", count = *count, name = named(key)));
        let one = |count: u32, said: fn(u32) -> String| (count > 0).then(|| said(count));
        one(self.annotations, |count| tr!("core-export-left-annotations", count = count))
            .into_iter()
            .chain(numbers)
            .chain(self.of_lines.iter().map(|key| tr!("core-export-left-lines", name = named(key))))
            .chain(one(self.boxes, |count| tr!("core-export-left-boxes", count = count)))
            .collect()
    }
}

/// The notes in the margin, where they stand on a page at the right.
pub(super) fn notes_beside(text: &Rect, notes: &Rect, (wide, facing): (f64, bool)) -> Option<MarginNotes> {
    let (gap, at_the_right) = if notes.x >= text.x + text.width - 0.5 {
        (notes.x - text.x - text.width, true)
    } else if notes.x + notes.width <= text.x + 0.5 {
        (text.x - notes.x - notes.width, false)
    } else {
        return None;
    };
    let side = match (at_the_right, facing) {
        (true, true) => Side::Outer,
        (true, false) => Side::Right,
        (false, true) => Side::Inner,
        (false, false) => Side::Left,
    };
    Some(MarginNotes { side, gap: gap.max(0.0), width: notes.width, text: (text.x, wide - text.x - text.width) })
}
