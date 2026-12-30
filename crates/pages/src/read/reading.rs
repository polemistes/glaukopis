//! A document read into what is set: a row of paragraphs, each ready for
//! its lines, and of the things that stand between them, each with its place
//! in the writer's own text.
//!
//! Nothing here knows of pages. What is printed of the document and in what
//! order is `order.rs`; what each thing looks like is said by the design;
//! what is asked of other programs is `asked.rs`; what a box on a page is to
//! carry, and so is no part of the running text, is `carried.rs`; what the
//! program makes itself, a contents, a bibliography, is `made.rs`; the notes
//! that stand at the end are put there in `ends.rs`.

use std::borrow::Cow;
use std::cell::OnceCell;
use std::collections::{BTreeMap, HashMap, HashSet};
use std::path::{Path, PathBuf};
use std::rc::Rc;
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use super::adjusting::{
    Adjusted, Adjusting, AskedLine, DIVIDED, Drawn, Goes, Half, Kept, MORE_LINES, NO_LETTER, Nearer, NumbersAt,
    NumbersHold, NumbersSaid, On, Pin, There, line_of, said_of_words,
};
use super::asked::Answers;
use super::carried::{How, Pages, Settled, Taken, figures, once_for_each, settle};
use super::cells::{self, Own, Parts, Ruled, TABLE};
use super::cleared::Cleared;
use super::counting::{Counted, Sign, Written};
use super::design::{
    After, AuthorsAt, Design, DownTo, NUMBER_MARGIN, NUMBER_TEXT, Shown as NumberShown, TEXT, Together,
    without_width_of_letters,
};
use super::ends::{End, Ending};
use super::fields::{Count, Counts, Late, NumberOf};
use super::formula;
use super::kept::id_of;
use super::letters::Shaped;
use super::made::AUTHORS;
pub use super::made::Listed;
use super::order::{Is, Stretch, in_order, print_names};
use super::own;
use super::picture::{self, Shown as Seen};
use super::ready::{Came, NumberIn, Ready, Thing, To, Wish, Wished, without_capitals};
use super::settings::{Align, Begins, Look, OF_A_WHOLE, Said, asked as asked_by, over};
use super::shapes::Around;
use super::sheet::{Carries, TEXT_STYLE};
use super::standing::{CaptionAt, FIGURE, OwnWidth, Standing};
use super::toned::Toned;
use super::within::{Holds, Within};
use glaukopis_base::tr;
pub use glaukopis_document::Step;
use glaukopis_document::beside::{self, Piece};
use glaukopis_document::grounds::ground_of;
use glaukopis_document::kinds::{self, OwnKind, Point};
use glaukopis_document::numberings::{NumberPosition, Numbered, Numbers, Reached, Refers, Unit};
use glaukopis_document::{
    Block, BreakKind, Document, Inline, Mark, NotePlace, RefForm, Stand, language_of, plain, safe_href, term,
    walk_printed, walk_ways,
};

/// How much of the width of the text a picture has that the text goes beside, where nothing is said of it.
const BESIDE_TEXT: f64 = 0.45;

/// What is laid under what is said by hand of a name: where an element begins
/// is said by its level alone (`uses/<id>/begins`), and never by the style of its name.
pub(super) fn name_begins(begins: Begins) -> Said {
    let begins = serde_json::to_value(begins).unwrap_or_else(|_| "text".into());
    Said::from_iter([("begins".to_owned(), begins)])
}

/// Where a text stands in the document: the element it is of, and the way
/// to it there. With an offset in units of UTF-16, where a thing that is no
/// text counts one, it is the place of a letter.
#[derive(Debug, Clone, Default, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Place {
    pub element: Option<Arc<str>>,
    pub steps: Vec<Step>,
}

impl Place {
    pub(crate) fn to(&self, step: Step) -> Place {
        let mut steps = self.steps.clone();
        steps.push(step);
        Place { element: self.element.clone(), steps }
    }

    /// It is in a cell of a table.
    pub(super) fn is_in_cell(&self) -> bool {
        self.steps.iter().any(|step| matches!(step, Step::Cell(..)))
    }
}

/// An element of the document, as far as its pages must know it.
#[derive(Debug, Clone, Default)]
pub struct Element {
    pub id: Option<Arc<str>>,
    /// The level or the other part it is.
    pub is: Option<Is>,
    /// The name by which the design says what holds for all elements like it
    /// (`uses`, `parts`): the id of what it is, or its depth in a document with no levels, `level-2`.
    pub like: String,
    /// Its name in plain words, whether it is printed over it or not, as far
    /// as the document tells it.
    pub name: String,
    /// Whether its name is printed, where it has one.
    pub printed: bool,
    /// What it says of itself as the document does.
    pub own: OwnDetails,
    /// Its number, where it has one.
    pub number: Option<String>,
    /// Where its number is shown, as that is said of all like it.
    pub numbered: NumberShown,
    /// How its number and its name stand to each other, where it has both.
    pub together: Together,
    /// Where its authors stand, of its name.
    pub authors: AuthorsAt,
    /// What it is called where all elements are listed, in plain words: none
    /// of one that a contents has not, however deep that goes.
    pub listed: Option<String>,
    /// The style of its name and how that looks, though nothing is printed of
    /// it; none of one that can have neither a name nor a number there.
    pub heading: Option<(String, Arc<Look>)>,
    /// How its number looks where it stands with its name, with what was said by hand of it alone, and the style of
    /// the name whose `-sign` says it of all like it; none where it has no number.
    pub sign: Option<(String, Arc<Look>)>,
    pub level: u8,
    pub depth: u8,
    /// Its own things among those of the document, without those of the elements under it.
    pub items: std::ops::Range<usize>,
    /// The element right over it, in [`Read::elements`].
    pub over: Option<usize>,
    /// The element whose pages it stands on; none where those are the document's own.
    pub on: Option<usize>,
    /// Its own pages, where it has some.
    pub pages: Option<Arc<Pages>>,
    /// Which design holds in it: 0 for that of the document, or one in [`Read::designs`] counted from 1.
    pub design: usize,
    /// It is in none of the document's texts, and printed only where a box shows it.
    pub apart: bool,
    /// It is in a text of its own, which a box shows.
    pub in_own: bool,
    /// It is none of the document's, but the notes that stand at the end of
    /// the one over it, or of the document (`ends.rs`). Such come last of all
    /// elements, wherever their things are in the row.
    pub notes: bool,
}

/// Which text a thing is of. All things of a document stand in one row, and
/// each text goes through those that are its own.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash)]
pub enum Lane {
    /// The running text, and the first of two that stand beside each other.
    #[default]
    Text,
    /// The other of the two, in the box that the first stands in.
    Right,
    /// What a box carries, by its number in [`Read::carried`].
    Box(usize),
}

/// What is carried by a box.
#[derive(Debug, Clone, PartialEq)]
pub enum Cargo {
    Name,
    /// The number of an element, where it stands by itself apart from its name.
    Number,
    /// An element that a box names, by its id.
    Element(String),
    /// A picture, a table or a formula that a box names.
    Figure(String),
}

impl Cargo {
    /// A box names this one thing, wherever it was written.
    pub fn is_given(&self) -> bool {
        matches!(self, Cargo::Element(_) | Cargo::Figure(_))
    }

    /// The id of what a box names.
    pub fn id(&self) -> Option<&str> {
        match self {
            Cargo::Element(id) | Cargo::Figure(id) => Some(id),
            _ => None,
        }
    }

    /// Whether what a box carries is this, where it names one thing.
    pub fn is_named_by(&self, carries: &Carries) -> bool {
        match (self, carries) {
            (Cargo::Element(id), Carries::Element(named)) | (Cargo::Figure(id), Carries::Figure(named)) => id == named,
            _ => false,
        }
    }
}

/// Some things in the row that a box carries.
#[derive(Debug, Clone)]
pub struct Carried {
    pub cargo: Cargo,
    /// The element on whose pages it is carried; none for those of the document.
    pub of: Option<usize>,
    /// On which of them; none of what a box names, which has its own way through the document (`rows.rs`).
    pub on: Option<usize>,
    /// It is in none of the document's texts: what of it no box has is printed nowhere.
    pub apart: bool,
    /// It is the same on every page that has its box, and does not go on (`set/same.rs`).
    pub same: bool,
    /// What the box says of its letters.
    pub style: Said,
}

/// A paragraph.
#[derive(Debug, Clone)]
pub struct Text {
    pub ready: Arc<Ready>,
    /// The sign that stands apart before it, of an item of a list.
    pub sign: Option<Arc<Ready>>,
    /// The writer's words beside its lines.
    pub beside: Vec<Beside>,
    /// A numbering may have a number beside some line of it, which is known when the pages are made
    /// ([`Running`](crate::set::running::Running)): so none of it is in its key.
    pub numbered: bool,
    /// The numbers that stand on lines of their own over its lines.
    pub above: Vec<Above>,
    /// The words that stand at a break between boxes within it, where its style says any.
    pub broken: Option<Arc<Broken>>,
}

impl Text {
    /// A paragraph with nothing beside it.
    pub(super) fn of(ready: Ready) -> Text {
        let (sign, broken) = (None, None);
        Text { ready: Arc::new(ready), sign, beside: Vec::new(), numbered: false, above: Vec::new(), broken }
    }
}

/// The words that stand at a break between boxes within a paragraph, or between it and the next where that says
/// the same, as its style says (`breakUnder`, `breakOver`): the program's, and no letter of them the writer's.
#[derive(Debug, Clone, PartialEq)]
pub struct Broken {
    /// How they look: as the style says that they are set in.
    pub look: Arc<Look>,
    /// Under the part before the break, and over what goes on after it.
    pub under: String,
    pub over: String,
    /// It goes on from the paragraph before it, which says the same words; and the one after it goes on from it.
    pub after: bool,
    pub on: bool,
}

/// The writer's words in the margin beside a line.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Beside {
    /// Where the line begins in the text as it is printed.
    pub at: usize,
    pub margin: String,
    /// The margin they stand in: the one across from the numbers.
    pub side: NumberPosition,
}

/// A number of a numbering that stands over the line it is of.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Above {
    /// The letter in the text as it is printed that it stands with.
    pub at: usize,
    pub n: Reached,
    /// How high the line of it is, with the room under it. Those of one numbering stand on one line.
    pub height: f64,
}

/// A thing in the row, in its place.
#[derive(Debug, Clone)]
pub struct Item {
    pub place: Place,
    /// The element it is of, in [`Read::elements`].
    pub element: usize,
    /// The name of its style in the design.
    pub style: String,
    /// What it is one of, however deep: two of one kind after one another
    /// have their own room between them. All items of lists are `list`, and a
    /// style is the rest.
    pub kind: String,
    /// The text after it begins anew: it is a name, or a paragraph of a kind that prints a sign where it has no words, as a
    /// break in the text does.
    pub opens: bool,
    /// A style was laid over it for what it stands after, and the room said there is that between the two.
    pub paired: bool,
    /// The name of that style.
    pub after: String,
    pub lane: Lane,
    /// Of two texts that stand beside each other, which two: those of one
    /// number begin at one height.
    pub pair: Option<usize>,
    /// The note that it is, by its number in [`Read::notes`], where it is one that stands at the end.
    pub note: Option<usize>,
    pub what: What,
    /// The paragraphs that go along with it, as its caption (`kept.rs`): those before it in the text, so many, and then
    /// those after it. Those of one thing in a row are its own.
    pub kept: Vec<Item>,
    pub kept_before: usize,
}

impl Item {
    /// All that goes along with it, and then with each of the things that stand beside each other where it is a row of such.
    pub fn all_kept(&self) -> impl Iterator<Item = &Item> {
        let row: &[Item] = if let What::Row(row) = &self.what { row } else { &[] };
        self.kept.iter().chain(row.iter().flat_map(|one| &one.kept))
    }
}

#[derive(Debug, Clone)]
pub enum What {
    Text(Text),
    Formula(Formula),
    Picture(Picture),
    Table(Table),
    /// Things that stand beside each other.
    Row(Vec<Item>),
    Break(BreakKind),
    /// The pages of an element begin here.
    Opening(Begins),
    /// Nothing, in the stead of a text that has none.
    Empty,
}

/// A formula on a line of its own.
#[derive(Debug, Clone)]
pub struct Formula {
    pub id: String,
    pub look: Arc<Look>,
    pub formula: Thing,
    /// Its parts, each set by itself, where the writer said it may break; none else.
    pub parts: Vec<Thing>,
    pub align: Option<Stand>,
    /// Where the paragraphs that go along with it stand, and how far from it.
    pub caption: (CaptionAt, f64),
}

#[derive(Debug, Clone)]
pub struct Picture {
    pub id: String,
    /// The file, by the SHA-256 of what it holds.
    pub file: String,
    pub name: String,
    /// What it shows, for those who do not see it.
    pub alt: String,
    /// How much of the width of the text it takes, where the writer said; in parts of one.
    pub wide: Option<f64>,
    /// How wide it was asked to be on the pages, where it stands beside others.
    pub own: Option<OwnWidth>,
    /// What is about it, and between which sides it stands.
    pub look: Arc<Look>,
    pub stands: Arc<Standing>,
    /// The picture itself, where it is there.
    pub seen: Option<Seen>,
}

#[derive(Debug, Clone)]
pub struct Table {
    pub id: String,
    pub rows: Vec<Vec<Cell>>,
    /// How much of the width of the text it takes, where the writer said; in parts of one.
    pub wide: Option<f64>,
    /// How wide it was asked to be on the pages, where it stands beside others.
    pub own: Option<OwnWidth>,
    /// What is about it, and between which sides it stands.
    pub look: Arc<Look>,
    pub stands: Arc<Standing>,
    pub ruled: Arc<Ruled>,
    /// How high a line is in a cell in which nothing is written.
    pub empty: f64,
}

#[derive(Debug, Clone)]
pub struct Cell {
    pub items: Vec<Item>,
    pub columns: u16,
    pub rows: u16,
    pub head: bool,
    /// How a text in it looks of which nothing else is said, and the name of its style.
    pub look: Arc<Look>,
    pub style: &'static str,
    /// What is said of it alone, or of its row or its column, on the pages or by the design.
    pub own: Option<Arc<Own>>,
}

impl Table {
    /// How many columns and rows each of its cells goes over.
    pub fn spans(&self) -> Vec<Vec<(usize, usize)>> {
        let of = |cell: &Cell| (cell.columns.into(), cell.rows.into());
        self.rows.iter().map(|row| row.iter().map(of).collect()).collect()
    }
}

/// A note, written by hand or made by the reference style.
#[derive(Debug, Clone)]
pub struct Note {
    /// Where its text stands; of a note that a style made, where the citation does.
    pub place: Place,
    /// Its number, which is printed before it: read by a test alone.
    #[cfg(test)]
    pub number: u32,
    /// The name of its style: `note`, or `endnote` where it stands at the end;
    /// and with `-apart` where the writer set it against what the others have.
    pub style: &'static str,
    pub made: bool,
    /// Its text, where it stands at the foot. That of one at the end is in the row.
    pub text: Option<Text>,
    /// Where in the row it is, where it stands at the end.
    pub at_end: Option<usize>,
    /// Where it is counted from 1 on every page: with which others, and how its number is written.
    pub by_page: Option<ByPage>,
}

/// How a note is counted from 1 on every page, which is known when the pages are made (`leads.rs`).
#[derive(Debug, Clone)]
pub struct ByPage {
    /// Those with the same are counted together: the notes of a text, and those of it that the writer set against what the
    /// others have.
    pub with: (Option<usize>, bool),
    pub sign: Sign,
}

/// What is told of a document where its pages say what it is.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct About {
    pub title: String,
    pub subtitle: String,
    pub authors: String,
    /// The date and the place of the document, as the writer said them.
    pub date: String,
    pub place: String,
    /// Where the first author is, and how they are written to.
    pub affiliation: String,
    pub email: String,
    /// What it is known by where it is published.
    pub publisher: String,
    pub edition: String,
    pub isbn: String,
    pub doi: String,
    pub language: Option<String>,
}

/// What an element says of itself that a document says too, where its own Document properties do: nothing where they
/// say nothing of it.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct OwnDetails {
    /// The names of its authors, and where the first of them is.
    pub authors: String,
    pub affiliation: String,
    pub subtitle: String,
}

/// How what stands beside the lines looks: the writer's words in the margin, and the numbers there and over the lines.
#[derive(Debug, Clone, Default)]
pub struct Asides {
    /// That of the text itself.
    pub text: Arc<Look>,
    pub margin: Arc<Look>,
    /// Of each numbering, by its number among those of the document.
    pub numbers: Vec<Arc<Look>>,
}

/// A document read.
#[derive(Debug, Clone, Default)]
pub struct Read {
    pub asides: Asides,
    /// The numbers of its numberings, as far as they are known without the pages.
    pub numbered: Arc<Numbered>,
    pub about: About,
    /// The designs that hold within some element, where any do: [`Pages::by`] counts them from 1.
    pub designs: Vec<Arc<Holds>>,
    /// The pages of what is under no element that has its own.
    pub pages: Arc<Pages>,
    pub elements: Vec<Element>,
    pub items: Vec<Item>,
    pub carried: Vec<Carried>,
    /// The notes, in the order they are referred to; a paragraph says which by their number here.
    pub notes: Vec<Note>,
    /// What is said of single pages, by the letters they go with, in the order of the row.
    pub pins: Vec<Pin>,
    /// Where pages began when they were kept, in the order of the row (`keeping.rs`).
    pub kept: Vec<Kept>,
    /// What is said of the numbers of pages at single pages and elements (`running.rs`).
    pub numbering: Vec<NumbersSaid>,
    /// The halves of ties, with the places of those that are made at a word (`ties.rs`).
    pub halves: Vec<Half>,
    /// What boxes name that were drawn on single pages, by its id, and how
    /// many such boxes: it begins on the page of the first of them that comes
    /// (`filling.rs`).
    pub drawn: HashMap<String, usize>,
    /// The lines of which something was asked.
    pub asked: Vec<AskedLine>,
    /// What the fields in its texts count, in the order they are written in (`fields.rs`).
    pub counts: Vec<Count>,
    /// The folder that the files of pictures are in, for those that a design has behind pages and boxes.
    pub pictures: Option<PathBuf>,
    /// What its other fields say, where that is known without the pages, of those that have an id: by that.
    pub fields: HashMap<String, String>,
    /// Where each work of a bibliography stands in the row: by the number of
    /// the element that has that, and the key of the work.
    pub works: HashMap<(usize, Arc<str>), usize>,
    /// What was said of places and came to nothing, by its id.
    pub asleep: Vec<String>,
    /// The works cited that nothing is known of.
    pub missing: Vec<String>,
    /// What there is to say of it to the writer.
    pub said: Vec<String>,
    /// What each contents lists that asks what Word and Writer cannot make of
    /// the names alone, by the number of its element (`made.rs`).
    pub listed: HashMap<usize, Vec<Listed>>,
    /// The kinds of the document: what one is based on, when its look in the
    /// design of the document is asked for by itself.
    pub own: Vec<OwnKind>,
}

impl Read {
    /// The design that some pages are made by, where that is not the document's.
    pub fn design(&self, pages: &Pages) -> Option<&Design> {
        self.designs.get(pages.by.checked_sub(1)?).map(|holds| &holds.design)
    }

    /// Shows every paragraph of the document with its place, wherever it
    /// stands: in the row, in tables and beside each other, in captions and
    /// in notes.
    pub fn each_text<'a>(&'a self, show: &mut dyn FnMut(&Place, &'a Text)) {
        fn go<'a>(items: &'a [Item], show: &mut dyn FnMut(&Place, &'a Text)) {
            for item in items {
                go(&item.kept, show);
                match &item.what {
                    What::Text(text) => show(&item.place, text),
                    What::Table(t) => t.rows.iter().flatten().for_each(|cell| go(&cell.items, show)),
                    What::Row(items) => go(items, show),
                    What::Picture(_) | What::Formula(_) | What::Break(_) | What::Opening(_) | What::Empty => {}
                }
            }
        }
        go(&self.items, show);
        for note in &self.notes {
            if let Some(text) = &note.text {
                show(&note.place, text);
            }
        }
    }
}

/// Reads a document, with what is said of less than the whole of it, and what was answered to all that was asked of it
/// ([`super::asked::questions`]). `pictures` is the folder that the files of pictures are in.
pub fn read(doc: &Document, design: &Design, nearer: &Nearer, answers: Answers, pictures: Option<&Path>) -> Read {
    read_counted(doc, design, nearer, &in_order(doc, design), answers, pictures).0
}

/// The style of the heading of a stretch and its depth, and whether it is
/// one of its own. The name of a level or an other part has a style of its
/// own by its id, `heading-chapter`, however deep it stands; in a document
/// with no levels a name is as deep as it stands, `heading-2`.
pub(crate) fn heading_style(stretch: &Stretch) -> (String, u32, bool) {
    match &stretch.is {
        Some(is) => (format!("heading-{}", is.id), 0, true),
        None => ("heading".into(), u32::from(stretch.level.clamp(1, 9)), false),
    }
}

/// How deep the name of an element stands in a kind of file that has no pages of ours, 1 for the first: a level by its
/// place among the levels, an other part as the level it is like, or else as deep as it stands.
pub(crate) fn level_in_files(stretch: &Stretch) -> u8 {
    let place = stretch.is.as_ref().and_then(|is| is.level.or(is.like));
    place.map_or(stretch.level, |place| u8::try_from(place + 1).unwrap_or(u8::MAX))
}

/// The same with the number of each heading, and of what has an id.
pub(crate) fn read_counted(
    doc: &Document,
    design: &Design,
    nearer: &Nearer,
    row: &[Stretch],
    asked: Answers,
    pictures: Option<&Path>,
) -> (Read, Vec<Option<Written>>, HashMap<String, Written>) {
    let mut within = Within::of(row, design, &doc.kinds, nearer);
    let mut row = row.to_vec();
    print_names(&mut row, &within);
    let printed: HashSet<Option<&str>> =
        row.iter().filter(|stretch| stretch.heading.is_some()).map(|stretch| stretch.element).collect();
    // The boxes that were drawn on single pages: all that is sent is of this document, also what the document itself keeps.
    let drawn: Vec<Drawn> = nearer.adjusted.iter().flat_map(|one| one.all_named(design)).collect();
    let (mut settled, pages) = settle(&row, design, &within, &drawn);
    let figures = figures(&settled, &pages, &drawn);
    // What a box shows is a text of its own, whose levels and design are not those of the document.
    once_for_each(&mut row, &mut settled, &mut within);
    own::settle(&mut row, &mut settled, &mut within, design, &doc.kinds, nearer);
    let row = &row[..];
    let numbered = Arc::new(numbered(doc, design, &printed, row, &within));
    let mut reader = Reader {
        doc,
        row,
        whole: design,
        within: &within,
        design,
        by: 0,
        adjusting: Adjusting::new(&nearer.adjusted),
        writes: nearer.writes.as_ref(),
        marks: 0,
        pictures,
        settled,
        figures,
        loose: Vec::new(),
        homes: HashMap::new(),
        given: vec![Said::new()],
        box_: 0,
        apart: false,
        lane: Lane::Text,
        pairs: 0,
        own: &doc.kinds,
        language: doc.language.as_deref().map(str::trim).filter(|l| !l.is_empty()),
        asked,
        unders: HashMap::new(),
        adjusted: HashMap::new(),
        looks: HashMap::new(),
        headings: Vec::new(),
        targets: HashMap::new(),
        counts: Counts::default(),
        astray: 0,
        noughts: noughts(row, &within, &doc.kinds, design),
        listed: None,
        element: 0,
        text: TEXT.into(),
        ended: HashMap::new(),
        noted: [0; 2],
        letters: 0,
        called: Vec::new(),
        counted: None,
        texts: Vec::new(),
        ending: Vec::new(),
        ends_boxed: false,
        ends: Rc::from([]),
        together: None,
        waits: None,
        begins: Begins::Text,
        room: None,
        over: None,
        places: OnceCell::new(),
        out: Read {
            numbered,
            pages: Arc::new(pages),
            about: about(doc),
            drawn: drawn.iter().filter_map(|of| of.carries.given()).fold(HashMap::new(), |mut all, id| {
                *all.entry(id.to_owned()).or_default() += 1;
                all
            }),
            own: doc.kinds.clone(),
            pictures: pictures.map(Path::to_path_buf),
            ..Read::default()
        },
    };
    reader.count(row);
    reader.hold_whole();
    reader.out.asides = reader.asides();
    reader.ends = reader.ends().into();
    let ends = reader.ends.clone();
    let mut ends = ends.iter().map(|(end, _)| end).peekable();
    let mut notes = Vec::new();
    for (n, stretch) in row.iter().enumerate() {
        while let Some(end) = ends.next_if(|end| end.at <= n) {
            notes.extend(reader.end(end, row.len() + notes.len()));
        }
        reader.ends_boxed = ends.peek().is_some_and(|end| reader.ends_in_box(end.of, n));
        reader.hold(n);
        reader.stretch(n, stretch);
    }
    for end in ends {
        notes.extend(reader.end(end, row.len() + notes.len()));
    }
    reader.out.elements.extend(notes);
    reader.hold_whole();
    reader.pin();
    reader.number();
    reader.keep();
    reader.tie();
    let asleep = reader.adjusting.asleep().collect();
    let things = reader.targets.iter().filter_map(|(id, target)| match target {
        Target::Thing(written) => Some(((*id).to_owned(), written.clone())),
        Target::Count(n) => {
            let count = &reader.out.counts[*n];
            let up_to = format!("{}{}", count.before, count.number);
            let (called, number) = (up_to.clone() + &count.closes(), count.number.clone());
            // Of what is only called by the count in what is kept with it, nothing stands before it.
            let whole = if count.id == **id { up_to } else { String::new() };
            Some(((*id).to_owned(), Written { whole, called, number, label: count.label().to_owned() }))
        }
        Target::Element { .. } | Target::Words => None,
    });
    let things = things.collect();
    let mut out = reader.out;
    out.asleep = asleep;
    out.designs.clone_from(&within.designs);
    out.missing = reader.asked.missing;
    out.said = reader.asked.said;
    out.said.extend(within.left_out.iter().map(|path| tr!("core-pages-change-unread", path = path.as_str())));
    if reader.astray > 0 {
        out.said.push(tr!("core-export-astray", count = reader.astray));
    }
    (out, reader.headings, things)
}

/// The numbers of the numberings of a document, those of its type among them. `printed` are the elements whose names are,
/// and each text is counted by the kinds that it is read by.
fn numbered(
    doc: &Document,
    design: &Design,
    printed: &HashSet<Option<&str>>,
    row: &[Stretch],
    within: &Within,
) -> Numbered {
    let its = row.iter().enumerate().filter_map(|(n, stretch)| Some((stretch.element?, within.kinds_in(n)?)));
    let its: HashMap<&str, &[OwnKind]> = its.collect();
    let kinds_of = |element: Option<&str>| its.get(element?).copied();
    Numbered::of(doc, &design.numberings(), &|element| printed.contains(&element), &kinds_of)
}

fn about(doc: &Document) -> About {
    let names: Vec<&str> = doc.authors().map(|a| a.name.trim()).collect();
    let first = doc.authors().next();
    let known = |name: &str| doc.identifiers.get(name).map_or("", |said| said.trim()).to_owned();
    About {
        title: plain(&doc.title),
        subtitle: doc.subtitle.clone().unwrap_or_default().trim().to_owned(),
        authors: names.join(", "),
        date: doc.date.as_deref().unwrap_or_default().trim().to_owned(),
        place: known("place"),
        publisher: known("publisher"),
        edition: known("edition"),
        isbn: known("isbn"),
        doi: known("doi"),
        affiliation: first.and_then(|a| a.affiliation.as_deref()).unwrap_or_default().trim().to_owned(),
        email: first.and_then(|a| a.email.as_deref()).unwrap_or_default().trim().to_owned(),
        language: doc.language.clone(),
    }
}

/// What some words stand in: all that is said of it, and what that comes to.
pub(super) struct Under {
    said: Said,
    pub(super) look: Arc<Look>,
    /// In how many steps it is set, and the point of a list that it is set in under (`Stands::point`).
    steps: u32,
    point: Option<(u64, u32)>,
    /// Told apart by this from every other.
    id: usize,
}

/// What words may point to.
pub(super) enum Target<'a> {
    Thing(Written),
    /// Words in a text, which have neither a number nor a name: they are known by their page alone.
    Words,
    /// What is called by a count, by its number in [`Read::counts`].
    Count(usize),
    Element {
        number: Option<Written>,
        name: &'a [Inline],
    },
}

/// How far the notes of a text are counted, and those of it that are still to stand at an end.
struct Noted {
    noted: [u32; 2],
    counted: Option<usize>,
    ending: Vec<Ending>,
}

/// How far one has come in a paragraph.
pub(super) struct Here<'a> {
    place: Place,
    /// The place reached in the writer's text.
    pub(super) source: u32,
    /// Spaces stand as they were written.
    spaces: bool,
    /// These are the words of a name, or of a caption that is printed again: a tab in them is a space, since the tabs
    /// of a list are those that its style says.
    pub(super) of_name: bool,
    /// Nothing is in the line yet.
    pub(super) fresh: bool,
    beside: Vec<Beside>,
    /// The numbers that stand in it, in the order of the text, and of one place in the order of the numberings.
    numbers: Vec<InText>,
    /// Those that stand where one has come to, until there is something else to put in; each with the marks of its place.
    come: Vec<(InText, BTreeMap<String, Value>)>,
    /// Where the words of the line begin.
    begin: usize,
    /// How far in its words begin.
    inset: f64,
    /// The kind of the paragraph, by which another line of that kind may begin where one of its lines ended; nothing where
    /// it is no paragraph of a text.
    kind: Option<&'a str>,
    /// How many of the words that come are those it begins with, which have a look of their own.
    lead: u32,
    /// The words of it of which something is said: from a letter up to another, and what.
    words: Vec<(u32, u32, &'a Said)>,
    /// What stands before the first of its words, until it is put in.
    before: String,
    /// The program makes it, and all that is printed counts as its text, letter
    /// by letter. The name of an element that is printed here again is without
    /// its notes, its marks of reference and the ends of its lines.
    pub(super) made: bool,
}

impl Here<'_> {
    /// Where a paragraph begins that the program makes.
    pub(super) fn made(place: &Place) -> Self {
        Here {
            place: place.clone(),
            source: 0,
            spaces: false,
            of_name: false,
            fresh: true,
            beside: Vec::new(),
            numbers: Vec::new(),
            come: Vec::new(),
            begin: 0,
            inset: 0.0,
            kind: None,
            lead: 0,
            words: Vec::new(),
            before: String::new(),
            made: true,
        }
    }
}

/// A number of a numbering that stands in the text before what it is of.
#[derive(Debug, Clone)]
struct InText {
    /// By which it is told.
    at: u32,
    n: Reached,
    /// It stands at a place that the writer put it at, and not where a line begins.
    is_place: bool,
    /// What is printed; nothing where only the pages know it.
    printed: Option<String>,
}

/// What a paragraph is, and where it stands: its style, how deep it is and
/// in how many steps it is set, and what is said of it for what it stands after.
#[derive(Debug, Clone, Copy, Default)]
pub(super) struct Stands<'a> {
    pub(super) style: &'a str,
    pub(super) depth: u32,
    pub(super) steps: u32,
    /// Of a paragraph that is set in under a point of a list: how far in the words of that stand, in so many bits
    /// (`f64::to_bits`), and in how many steps it is set.
    pub(super) point: Option<(u64, u32)>,
    /// The name of a style; empty where nothing is said.
    pub(super) after: &'a str,
}

/// How a paragraph of a text is set by what stands before it: its number where it is of a list, how deep it is, and the
/// point that it is set in under ([`Stands::point`]).
#[derive(Debug, Clone, Copy, Default)]
pub(super) struct Set {
    pub(super) number: Option<u32>,
    /// As deep as it is set in, where nothing is said.
    pub(super) depth: Option<u32>,
    pub(super) point: Option<(u64, u32)>,
}

impl<'a> Stands<'a> {
    pub(super) fn of(style: &'a str) -> Stands<'a> {
        Stands { style, ..Default::default() }
    }

    /// The same with what is said of it for what it stands after: [`Reader::after`].
    pub(super) fn after(style: &'a str, after: &'a str) -> Stands<'a> {
        Stands { style, after, ..Default::default() }
    }
}

/// What a paragraph stands in: the design that holds there, its style, how
/// deep it is and in how many steps, what it stands after, and its box.
type UnderKey = (usize, String, u32, u32, Option<(u64, u32)>, String, (usize, bool));

pub(super) struct Reader<'a> {
    pub(super) doc: &'a Document,
    pub(super) row: &'a [Stretch<'a>],
    /// The design of the document, and those that hold within elements of it.
    pub(super) whole: &'a Design,
    pub(super) within: &'a Within,
    /// The one that holds where it reads now, and its number among them.
    pub(super) design: &'a Design,
    by: usize,
    /// What is said of single places.
    pub(super) adjusting: Adjusting<'a>,
    /// The paragraph that the writer is in.
    writes: Option<&'a Place>,
    /// How many looks of whole paragraphs there are, by which they are told apart.
    marks: usize,
    /// The kinds that what is read now is read by: those of the document, with those that an element with a type of its own
    /// has besides (`within.rs`), or, where a box shows such an element, those of that (`own.rs`). They change with the design.
    pub(super) own: &'a [OwnKind],
    pub(super) language: Option<&'a str>,
    pub(super) asked: Answers,
    /// Where the files of pictures are.
    pictures: Option<&'a std::path::Path>,
    /// What became of each element.
    pub(super) settled: Vec<Settled>,
    /// The images, tables and formulas that boxes name, with what those say of them, until they are come to.
    figures: HashMap<String, Said>,
    /// Those of them that stood in a cell or beside others: they come in the row after what they were in.
    loose: Vec<Item>,
    /// The text that each element goes on in which a box carries, with what that says.
    homes: HashMap<usize, (usize, Lane)>,
    /// What boxes say of the text in them, and which of these holds here: the first is nothing.
    given: Vec<Said>,
    pub(super) box_: usize,
    /// What is read now is in none of the document's texts.
    apart: bool,
    /// The text that what is read is of.
    pub(super) lane: Lane,
    /// How many times two texts stand beside each other.
    pairs: usize,
    unders: HashMap<UnderKey, Rc<Under>>,
    /// The same with what was said of them by hand, by what they are laid over.
    adjusted: HashMap<(usize, String), Rc<Under>>,
    looks: HashMap<(usize, String), Arc<Look>>,
    /// The number of each heading, by its stretch.
    pub(super) headings: Vec<Option<Written>>,
    pub(super) targets: HashMap<&'a str, Target<'a>>,
    /// What the fields count.
    pub(super) counts: Counts<'a>,
    /// How many words point to nothing that is printed.
    pub(super) astray: u32,
    /// What stands where the number of a page is to be until it is known.
    pub(super) noughts: &'static str,
    /// The bibliography that has the works of what is printed now, by the number of its element.
    listed: Option<usize>,
    pub(super) element: usize,
    /// The style that text has here.
    text: String,
    /// Where the last line with words in it ended of each kind of paragraph that has a line in this text which begins where
    /// the one before it ended.
    ended: HashMap<String, f64>,
    /// How many notes there are since they were last counted from 1, and of
    /// those that the writer set against what the others have.
    noted: [u32; 2],
    /// How many letters have been read, those of the notes with them, and after how many of these each note is called that
    /// is counted from 1 on every page, with which it is counted.
    letters: usize,
    called: Vec<(usize, (Option<usize>, bool))>,
    /// The element that they were counted from 1 at.
    counted: Option<usize>,
    /// How far they were counted in the texts that the one which is read now stands in, the innermost last.
    texts: Vec<Noted>,
    /// The notes that are to stand at the next end, and whether that is in the box that what is read now is in.
    pub(super) ending: Vec<Ending>,
    ends_boxed: bool,
    /// Where notes stand at the end, each with the element they will be where any are called before it.
    pub(super) ends: Rc<[(End, Option<usize>)]>,
    /// How the number of the name that is read now stands to it, where its level says.
    together: Option<Together>,
    /// What the sign of the note that is read next waits for, where only the pages can say it.
    waits: Option<Late>,
    /// Where the first of an element begins that is read now, its name or the authors over that.
    pub(super) begins: Begins,
    /// The room before an element whose name is not printed, until something has come of it, and the text it is of.
    room: Option<(Lane, f64)>,
    /// The same for what is read now, which is the first that comes of it.
    over: Option<f64>,
    /// Where the words stand that others point to, by their targets, found where a cross-reference asks for a number there.
    places: OnceCell<HashMap<&'a str, WhereWords<'a>>>,
    pub(super) out: Read,
}

/// Where some words stand: the element, the way to their paragraph, and the first letter of them.
type WhereWords<'a> = (Option<&'a str>, Vec<Step>, u32);

impl<'a> Reader<'a> {
    // ---- looks

    /// All that is said of a paragraph that stands so.
    pub(super) fn under(&mut self, stands: Stands) -> Rc<Under> {
        let Stands { style, depth, steps, point, after } = stands;
        let key = (self.by, style.to_owned(), depth, steps, point, after.to_owned(), (self.box_, self.is_same()));
        if let Some(under) = self.unders.get(&key) {
            return under.clone();
        }
        let mut said = self.design.paragraph(style, depth, self.own);
        // What is said for what it stands after, with what that is based on: of the level an other part is like.
        if !after.is_empty() {
            self.design.words(&mut said, after, self.own);
        }
        let mut of_box = self.given[self.box_].clone();
        without_width_of_letters(&mut of_box, style);
        over(&mut said, &of_box);
        if self.box_ > 0 {
            let deeper = self.design.at_depth(style, depth);
            let deeper = Some(&*deeper).filter(|deeper| *deeper != style);
            let styles: Vec<&str> = [Some(style), deeper, Some(after)].into_iter().flatten().collect();
            self.within.over_box(self.by, &mut said, &of_box, &styles);
        }
        let under = self.come_to(said, steps, point);
        self.unders.insert(key, under.clone());
        under
    }

    /// The same with what was said by hand of the paragraph at a place laid over it, by which its sign is known.
    fn under_by_hand(&mut self, stands: Stands, place: &Place) -> Rc<Under> {
        let under = self.under(stands);
        let by_hand = self.adjusting.whole(On::Paragraph, place);
        if by_hand.is_empty() { under } else { self.laid(&under, &by_hand) }
    }

    /// What is read now is the same on every page that has its box.
    fn is_same(&self) -> bool {
        matches!(self.lane, Lane::Box(n) if self.out.carried[n].same)
    }

    /// What is said to be in no language of its own is in that of the document.
    fn in_a_language(&self, said: &mut Said) {
        if let Some(language) = self.language {
            said.entry("language").or_insert_with(|| language.into());
        }
    }

    /// What all that is said of a paragraph comes to.
    fn come_to(&mut self, mut said: Said, steps: u32, point: Option<(u64, u32)>) -> Rc<Under> {
        self.in_a_language(&mut said);
        let mut look = self.design.look(&said);
        // Under a point it begins where the words of that do, and goes on in from there.
        let (from, of) = point.map_or((0.0, 0), |(words, of)| (f64::from_bits(words), of + 1));
        look.indent_start += from + f64::from(steps.saturating_sub(of)) * look.indent_step;
        look.closer = self.is_same();
        self.marks += 1;
        Rc::new(Under { said, look: Arc::new(look), steps, point, id: self.marks })
    }

    /// The same with what was said of it by hand laid over the rest.
    pub(super) fn laid(&mut self, under: &Under, said: &[&Said]) -> Rc<Under> {
        let key = (under.id, serde_json::to_string(said).unwrap_or_default());
        if let Some(under) = self.adjusted.get(&key) {
            return under.clone();
        }
        let mut all = under.said.clone();
        said.iter().for_each(|said| over(&mut all, said));
        let laid = self.come_to(all, under.steps, under.point);
        self.adjusted.insert(key, laid.clone());
        laid
    }

    /// The same with the room over it that is before the element it is the first thing of, where it is that: it is the
    /// room between it and what stands before it, also where that is of the same kind.
    fn with_room(&mut self, under: Rc<Under>) -> Rc<Under> {
        let Some(room) = self.over.take() else { return under };
        let said = [("before", room.max(under.look.before).into()), ("between", Value::Null)];
        self.laid(&under, &[&Said::from_iter(said.map(|(name, value)| (name.to_owned(), value)))])
    }

    /// From here on that design holds which does in an element, and the kinds that it is read by.
    pub(super) fn hold(&mut self, n: usize) {
        self.by = self.within.nth(n);
        self.design = self.within.design(self.by).unwrap_or(self.whole);
        self.own = self.kinds_in(n);
    }

    /// The kinds that an element is read by, by its number in the row.
    pub(super) fn kinds_in(&self, n: usize) -> &'a [OwnKind] {
        self.within.kinds_in(n).unwrap_or(&self.doc.kinds)
    }

    /// The design of the text that is read: that of the document, or of a text of its own.
    pub(super) fn of_text(&self) -> &'a Design {
        self.of_text_at(self.element)
    }

    /// The same of the text that an element is in.
    pub(super) fn of_text_at(&self, n: usize) -> &'a Design {
        let own = self.settled.get(n).and_then(|of| self.settled[of.text?].text_design);
        own.and_then(|by| self.within.design(by)).unwrap_or(self.whole)
    }

    /// A text of its own has been read, and that which it stands in goes on.
    pub(super) fn leave(&mut self) {
        if let Some(Noted { noted, counted, ending }) = self.texts.pop() {
            (self.noted, self.counted, self.ending) = (noted, counted, ending);
        }
    }

    /// Where the notes of the text that is read stand.
    fn notes_at(&self) -> NotePlace {
        self.of_text().notes.at
    }

    /// From here on that of the document holds.
    pub(super) fn hold_whole(&mut self) {
        (self.design, self.by, self.own) = (self.whole, 0, &self.doc.kinds);
    }

    /// The words a paragraph of a style and a look has at a break between boxes, where its look says any: in the
    /// style that it says, with the words of the paragraph before it of a style that they name, and those in the
    /// language of the document. The paragraph before it, where that says the same words, is told that this one
    /// goes on from it.
    fn broken(&mut self, style: &str, look: &Arc<Look>, out: &mut [Item]) -> Option<Arc<Broken>> {
        if look.break_under.trim().is_empty() && look.break_over.trim().is_empty() {
            return None;
        }
        let set = match look.break_style.trim() {
            "" => look.clone(),
            other if other == style => look.clone(),
            other => self.under(Stands::of(other)).look.clone(),
        };
        let language = self.language;
        let (under, over) = (filled(&look.break_under, out, language), filled(&look.break_over, out, language));
        let mut broken = Broken { look: set, under, over, after: false, on: false };
        let before = out.last_mut().filter(|item| item.lane == self.lane);
        if let Some(What::Text(text)) = before.map(|item| &mut item.what)
            && let Some(was) =
                text.broken.as_mut().filter(|was| (&was.under, &was.over) == (&broken.under, &broken.over))
        {
            Arc::make_mut(was).on = true;
            broken.after = true;
        }
        Some(Arc::new(broken))
    }

    /// How what stands beside the lines looks.
    fn asides(&mut self) -> Asides {
        (self.box_, self.lane) = (0, Lane::Text);
        let text = self.under(Stands::of(super::design::TEXT));
        let count = self.out.numbered.numberings().len();
        Asides {
            text: text.look.clone(),
            margin: self.named_look(&text, "line-margin"),
            numbers: (0..count).map(|n| self.number_look_of(&text, NUMBER_MARGIN, n, &BTreeMap::new())).collect(),
        }
    }

    /// How a number of a numbering looks, by the style of where it stands and what the numbering says over that; with the
    /// marks of its place.
    fn number_look_of(&mut self, under: &Under, style: &str, n: Reached, marks: &BTreeMap<String, Value>) -> Arc<Look> {
        let numbered = self.out.numbered.clone();
        let own = &numbered.numberings()[n].look;
        let key = format!("#{style} {} {}", numbered.key(n), serde_json::to_string(marks).unwrap_or_default());
        self.look_over(under, key, |said, reader| {
            reader.design.lay(said, style);
            over(said, own);
            reader.lay_marks(said, marks);
            OF_A_WHOLE.iter().for_each(|name| _ = said.remove(*name));
        })
    }

    /// The look of words that are more than the text they stand in, by what `lay` says over it.
    fn look_over(&mut self, under: &Under, key: String, lay: impl FnOnce(&mut Said, &Self)) -> Arc<Look> {
        let key = (under.id, key);
        if let Some(look) = self.looks.get(&key) {
            return look.clone();
        }
        let mut said = under.said.clone();
        lay(&mut said, self);
        self.in_a_language(&mut said);
        let look = if said == under.said { under.look.clone() } else { Arc::new(self.design.look(&said)) };
        self.looks.insert(key, look.clone());
        look
    }

    /// The look of words with their marks.
    pub(super) fn words_look(&mut self, under: &Under, marks: &BTreeMap<String, Value>) -> Arc<Look> {
        self.words_look_with(under, marks, &[])
    }

    /// The same with what was said of them by hand.
    fn words_look_with(&mut self, under: &Under, marks: &BTreeMap<String, Value>, by_hand: &[&Said]) -> Arc<Look> {
        if marks.is_empty() && by_hand.is_empty() {
            return under.look.clone();
        }
        self.marked_look(under, None, marks, by_hand)
    }

    /// The look of what one style says by itself over a text, as of a formula, with the marks that the thing has among
    /// the words.
    fn thing_look(&mut self, under: &Under, style: &str, marks: &BTreeMap<String, Value>) -> Arc<Look> {
        if marks.is_empty() { self.named_look(under, style) } else { self.marked_look(under, Some(style), marks, &[]) }
    }

    fn marked_look(
        &mut self,
        under: &Under,
        style: Option<&str>,
        marks: &BTreeMap<String, Value>,
        by_hand: &[&Said],
    ) -> Arc<Look> {
        let mut key = serde_json::to_string(marks).unwrap_or_default();
        if let Some(style) = style {
            key = format!("@{style} {key}");
        }
        if !by_hand.is_empty() {
            key += &serde_json::to_string(by_hand).unwrap_or_default();
        }
        self.look_over(under, key, |said, reader| {
            if let Some(style) = style {
                reader.design.lay(said, style);
            }
            reader.lay_marks(said, marks);
            OF_A_WHOLE.iter().for_each(|name| _ = said.remove(*name));
            by_hand.iter().for_each(|by_hand| over(said, by_hand));
        })
    }

    /// Lays what the marks of some words say over the rest.
    fn lay_marks(&self, said: &mut Said, marks: &BTreeMap<String, Value>) {
        if let Some(kind) = kind_of(marks, self.own) {
            self.design.words(said, kind, self.own);
        }
        if let Some(language) = language_of(marks) {
            said.insert("language".into(), language.into());
        }
        // Always in this order, so that the same marks always come to the same.
        for mark in MARKS {
            if !marks.get(mark).is_some_and(|v| !v.is_null() && *v != Value::Bool(false)) {
                continue;
            }
            let slanted = said.get("italic") == Some(&Value::Bool(true));
            self.design.words(said, mark, self.own);
            // What is marked out of a slanted text stands upright.
            if mark == "em" && slanted && said.get("italic") == Some(&Value::Bool(true)) {
                said.insert("italic".into(), false.into());
            }
        }
        if let Some(hex) = ground_of(marks) {
            over(said, &Said::from_iter([("behind".to_owned(), format!("#{hex}").into())]));
        }
    }

    /// The look of what one style says by itself over a text: of the sign of a note, of a formula.
    pub(super) fn named_look(&mut self, under: &Under, style: &str) -> Arc<Look> {
        self.look_over(under, format!("@{style}"), |said, reader| reader.design.lay(said, style))
    }

    pub(super) fn sign_look(&mut self, under: &Under, style: &str) -> Arc<Look> {
        self.look_over(under, format!("@sign {style}"), |said, reader| reader.design.sign(said, style, reader.own))
    }

    /// The same of the number of an element that stands with its name, by the place of that name: with what was said
    /// by hand of that number alone, as of one that stands by itself (`number_alone`).
    fn number_look(&mut self, under: &Under, style: &str, name: &Place) -> Arc<Look> {
        let place = Place { element: name.element.clone(), steps: vec![Step::Number] };
        let by_hand: Vec<Said> = self.adjusting.whole(On::Paragraph, &place).into_iter().cloned().collect();
        if by_hand.is_empty() {
            return self.sign_look(under, style);
        }
        let key = format!("@sign {style} {}", serde_json::to_string(&by_hand).unwrap_or_default());
        self.look_over(under, key, |said, reader| {
            reader.design.sign(said, style, reader.own);
            by_hand.iter().for_each(|by_hand| over(said, by_hand));
        })
    }

    /// A sign that stands by itself, outside the paragraph or the formula it
    /// is of, and so takes nothing of how that stands.
    fn apart(&mut self, under: &Under, style: &str, words: &str, waits: Option<Late>) -> Arc<Ready> {
        let look = self.look_over(under, format!("@apart {style}"), |said, reader| {
            reader.design.sign(said, style, reader.own);
            for indent in ["indentFirst", "indentStart", "indentEnd", "indentHanging"] {
                said.insert(indent.into(), 0.into());
            }
            said.insert("align".into(), "start".into());
        });
        let mut ready = Ready::new(look.clone());
        put_sign(&mut ready, words, waits, &look);
        Arc::new(ready.done())
    }

    /// A box names an image, a table or a formula, by its id.
    pub(super) fn is_boxed(&self, id: &str) -> bool {
        self.figures.contains_key(id)
    }

    /// The box that names what stands at a place and has it out of its text, also out of a cell or from beside others,
    /// but not out of one of two texts that stand beside each other.
    fn box_of(&mut self, block: &Block, place: &Place) -> Option<(Taken, Cargo)> {
        if place.steps.iter().any(|step| matches!(step, Step::Side(_))) {
            return None;
        }
        let (id, style) = self.figures.remove_entry(id_of(block)?)?;
        Some((Taken { on: None, how: How { style, ..How::default() } }, Cargo::Figure(id)))
    }

    /// From here on what is read stands in a box that says this of its
    /// letters. Gives back what held before.
    fn give(&mut self, said: &Said) -> usize {
        let mut said = said.clone();
        // No page begins within a box.
        said.insert("begins".into(), "text".into());
        let there = self.given_as(said);
        std::mem::replace(&mut self.box_, there)
    }

    /// Reads what stands in a box that carries it, as a text of its own.
    fn carry<T>(&mut self, taken: &Taken, cargo: Cargo, of: Option<usize>, read: impl FnOnce(&mut Self) -> T) -> T {
        let same = taken.how.same;
        self.out.carried.push(Carried {
            cargo,
            of,
            on: taken.on,
            apart: self.apart,
            same,
            style: taken.how.style.clone(),
        });
        let lane = Lane::Box(self.out.carried.len() - 1);
        let before = (self.give(&taken.how.style), std::mem::replace(&mut self.lane, lane));
        let out = read(self);
        (self.box_, self.lane) = before;
        out
    }

    // ---- numbers

    /// How the name of a stretch looks, with what was said of it by hand.
    pub(super) fn name_under(&mut self, stretch: &Stretch) -> Rc<Under> {
        let (style, depth, _) = heading_style(stretch);
        let under = self.under(Stands { depth, ..Stands::of(&style) });
        let place = Place { element: stretch.element.map(Into::into), steps: vec![Step::Name] };
        let mut by_hand = self.adjusting.whole(On::Paragraph, &place);
        let begins = name_begins(Begins::Text);
        by_hand.insert(0, &begins);
        self.laid(&under, &by_hand)
    }

    /// How the number and the name of a stretch stand to each other: as was said by hand of its name alone
    /// (`setTogether`), or else of all like it, or else as the style of its name has its sign.
    fn together(&mut self, stretch: &Stretch) -> Together {
        let place = Place { element: stretch.element.map(Into::into), steps: vec![Step::Name] };
        let said = self.adjusting.whole(On::Paragraph, &place);
        let by_hand = said.iter().rev().find_map(|said| serde_json::from_value(said.get("setTogether")?.clone()).ok());
        by_hand.or(stretch.said(self.design).together).unwrap_or_else(|| {
            let over = stretch.may_be_numbered() && self.name_under(stretch).look.sign_over;
            if over { Together::Over } else { Together::Before }
        })
    }

    /// The number of a stretch by itself, apart from its name, in the box that carries it: as the number of its name
    /// looks, with what was said by hand of it alone over that.
    fn number_alone(&mut self, stretch: &Stretch, written: &Written) -> Option<Item> {
        let (style, depth, _) = heading_style(stretch);
        let under = self.under(Stands { depth, ..Stands::of(&style) });
        let place = Place { element: stretch.element.map(Into::into), steps: vec![Step::Number] };
        let mut said = under.said.clone();
        self.design.sign(&mut said, &style, self.own);
        // It is no first line of a paragraph, and stands where its box puts it.
        for indent in ["indentFirst", "indentStart", "indentEnd", "indentHanging"] {
            said.insert(indent.into(), 0.into());
        }
        said.insert("begins".into(), "text".into());
        for by_hand in self.adjusting.whole(On::Paragraph, &place) {
            over(&mut said, by_hand);
        }
        let look = self.come_to(said, under.steps, under.point).look.clone();
        let mut ready = Ready::new(look.clone());
        ready.given(&written.whole, &look, 0);
        self.ask_lines(&mut ready, &place);
        let text = Text::of(ready.done());
        Some(self.item(place, format!("{style}-sign"), What::Text(text)))
    }

    /// Whether it was said by hand of the name of a stretch alone that it has a number, or that it has none.
    fn numbered_by_hand(&mut self, stretch: &Stretch) -> Option<bool> {
        let place = Place { element: stretch.element.map(Into::into), steps: vec![Step::Name] };
        let said = self.adjusting.whole(On::Paragraph, &place);
        said.iter().rev().find_map(|said| said.get("numbered")?.as_bool())
    }

    /// Gives everything that is counted its number, and so makes known what
    /// words may point to, wherever in the document they stand.
    fn count(&mut self, row: &'a [Stretch<'a>]) {
        // Each text of its own is counted by itself.
        let mut all: HashMap<Option<usize>, Counted> = HashMap::new();
        // Of a sign that asks for more numbers than there are, only those that there are.
        let write = |sign: Sign, numbers: &[u32]| sign.of_no_more(numbers.len()).write(numbers);
        for (n, stretch) in row.iter().enumerate() {
            self.hold(n);
            // Of what no box shows nothing is read.
            if stretch.apart && self.settled[n].within.is_none() {
                self.headings.push(None);
                continue;
            }
            let counted = all.entry(self.counted_in(n)).or_default();
            let mut number = None;
            if let Some(is) = &stretch.is {
                // Counted with those of its id, from 1 again in each element of the level said, where it stands in one:
                // as the design that holds in it says, which may be that of an element it stands in.
                let said = stretch.said(self.design);
                // Whether its number is shown, and whether it is counted: where numbers are shown only where there is
                // no name, those with a name are counted all the same, and where only where there is one, those
                // without are not.
                let named = stretch.name.is_some();
                let (shown, counts) =
                    match (self.numbered_by_hand(stretch), said.numbered.unwrap_or(NumberShown::Never)) {
                        (Some(by_hand), _) => (by_hand, by_hand),
                        (None, NumberShown::Always) => (true, true),
                        (None, NumberShown::Named) => (named, named),
                        (None, NumberShown::Nameless) => (!named, true),
                        (None, NumberShown::Never) => (false, false),
                    };
                let again = said.again.as_deref().filter(|again| !again.trim().is_empty());
                let within = again.and_then(|again| self.over_of(row, n, again));
                // The numbers of what it stands in, as they are written there, the nearest last; where what it stands
                // in has none it has none either, and is not counted.
                let sign = Sign::read(&self.name_under(stretch).look.sign, self.language);
                let mut before = Vec::new();
                let mut over = self.over_in_text(n);
                // What stands in one of its own level, as what is deeper than the last level does, is counted with
                // that, and has not its number before its own: a section under a section of chapter 3 is 3.3.
                let rank = |is: &Is| is.level.or(is.like);
                let beside = |m: usize| {
                    let (own, there) = (rank(is), row[m].is.as_ref().and_then(rank));
                    own.zip(there).is_some_and(|(own, there)| there >= own)
                };
                while before.len() + 1 < sign.numbers() {
                    let Some(m) = over else { break };
                    if beside(m) {
                        over = self.over_in_text(m);
                        continue;
                    }
                    match counted.written(m) {
                        Some(written) => before.insert(0, written.to_owned()),
                        None if before.is_empty() && row[m].is.is_some() => break,
                        None => {}
                    }
                    over = self.over_in_text(m);
                }
                let mut overs = std::iter::successors(self.over_in_text(n), |&m| self.over_in_text(m));
                let stands_in = overs.find(|&m| !beside(m)).is_some_and(|m| row[m].is.is_some());
                let lacking = sign.numbers() > 1 && stands_in && before.is_empty();
                let own = counted.next(&is.id, within, counts && !lacking);
                if shown && !lacking {
                    let before: Vec<&str> = before.iter().map(String::as_str).collect();
                    let written = sign.write_with(&before, own);
                    // A number that a sign without one comes to is none, and nothing is written of it in what it holds.
                    if !written.number.is_empty() {
                        counted.keep(n, &written.number);
                    }
                    number = Some(written);
                }
            } else if stretch.may_be_numbered() {
                // In a document with no levels a name is counted by how deep it stands; what stands in an other part,
                // and what a box names where it was not written, are not counted among the rest.
                let (style, depth, _) = heading_style(stretch);
                let look = self.name_under(stretch).look.clone();
                let sign = Sign::read(&look.sign, self.language);
                let usual =
                    || self.whole.paragraph(&style, depth, &self.doc.kinds).get("numbered") == Some(&true.into());
                let counts = look.numbered || !usual();
                let mut overs = std::iter::successors(self.over_in_text(n), |&m| self.over_in_text(m));
                let in_other = overs.any(|m| row[m].is_other());
                if !in_other {
                    let numbers = counted.deeper(usize::from(stretch.level), counts);
                    // One that was given its number by hand has as much of it as there is.
                    let given = look.numbered && self.numbered_by_hand(stretch) == Some(true);
                    let without = numbers.iter().rposition(|&n| n == 0).filter(|_| given).map_or(0, |n| n + 1);
                    let numbers = &numbers[without..];
                    let asked = &numbers[numbers.len().saturating_sub(sign.numbers())..];
                    number = (look.numbered && !asked.contains(&0)).then(|| write(sign, numbers));
                } else if look.numbered && self.numbered_by_hand(stretch) == Some(true) {
                    // Counted with nothing else, as what stands in a preface: with those beside it that were given theirs.
                    let own = counted.next("@beside", self.settled[n].over, true);
                    number = Some(write(sign, &[own]));
                }
            }
            // Words point to nothing that is on many pages.
            let is_header = self.is_header(n);
            if let (false, Some(id), Some(name)) = (is_header, stretch.element, stretch.name) {
                self.targets.entry(id).or_insert(Target::Element { number: number.clone(), name });
            }
            self.headings.push(number);
            let mut words = Vec::new();
            walk_printed(
                stretch.blocks,
                self.own,
                &mut |block| {
                    // What words may point to, called as such things are until a count calls it (`fields.rs`).
                    let (id, word) = match block {
                        Block::Figure { id, .. } => (id, "@figure"),
                        Block::Table(table) => (&table.id, "@table"),
                        Block::Equation { id, tex, .. } if !tex.trim().is_empty() => (id, ""),
                        _ => return,
                    };
                    if !id.is_empty() && !is_header {
                        let called = Sign::words(word, self.language);
                        let bare = Written { called, ..Written::default() };
                        self.targets.entry(id).or_insert(Target::Thing(bare));
                    }
                },
                &mut |line| targets_in(line, &mut words),
            );
            for id in words.into_iter().filter(|_| !is_header) {
                self.targets.entry(id).or_insert(Target::Words);
            }
            self.count_fields(n);
        }
        self.counted_fields();
    }

    /// How a box shows the text that an element is in; nothing of what is in none.
    pub(super) fn boxed_so(&self, n: usize) -> Option<&How> {
        let top = self.settled.get(n)?.within?;
        self.settled[top].taken.as_ref().map(|taken| &taken.how)
    }

    /// Whether an element is in a header: a text that is the same on many pages.
    pub(super) fn is_header(&self, n: usize) -> bool {
        self.boxed_so(n).is_some_and(How::is_header)
    }

    /// The nearest element over one in its text that is of the level with this id, or an other part that is like it.
    fn over_of(&self, row: &[Stretch], n: usize, id: &str) -> Option<usize> {
        std::iter::successors(self.over_in_text(n), |&m| self.over_in_text(m)).find(|&m| self.is_like(&row[m], id))
    }

    /// The text that an element is counted in: one of its own, by the element at the top of that, or that of the
    /// document. The one at the top, where its name is printed, is counted where it stands.
    fn counted_in(&self, n: usize) -> Option<usize> {
        let text = self.settled[n].text;
        if text == Some(n) { self.settled[n].over.and_then(|over| self.settled[over].text) } else { text }
    }

    /// The element right over one, where the two are counted in the same text.
    fn over_in_text(&self, n: usize) -> Option<usize> {
        self.settled[n].over.filter(|&over| self.counted_in(over) == self.counted_in(n))
    }

    /// Whether an element is of the level with this id, or an other part that is like it.
    fn is_like(&self, stretch: &Stretch, id: &str) -> bool {
        let like = |is: &Is| is.like.and_then(|like| self.design.levels.get(like)).is_some_and(|level| level == id);
        stretch.is.as_ref().is_some_and(|is| &*is.id == id || like(is))
    }

    // ---- the row

    /// An element's own things. One that a box carries is read with all that
    /// is under it, one after another, into the same text.
    fn stretch(&mut self, n: usize, stretch: &Stretch<'a>) {
        let here = self.settled[n].clone();
        self.go_home(here.within, here.on);
        self.apart = stretch.apart;
        // The notes of a text of its own are counted from 1, and stand at its own end.
        if here.text == Some(n) {
            let ending = std::mem::take(&mut self.ending);
            self.texts.push(Noted { noted: self.noted, counted: self.counted, ending });
            (self.noted, self.counted) = ([0; 2], None);
        }
        // Of what no box shows nothing is read.
        if stretch.apart && here.within.is_none() {
            let (id, items) = (stretch.element.map(Into::into), self.out.items.len()..self.out.items.len());
            self.element = self.out.elements.len();
            self.out.elements.push(Element { id, items, over: here.over, apart: true, ..Element::default() });
            return;
        }
        match here.taken.as_ref().zip(stretch.element) {
            Some((taken, id)) => {
                let lane = self.carry(taken, Cargo::Element(id.to_owned()), here.on, |reader| {
                    reader.own_things(n, stretch, &here);
                    (reader.box_, reader.lane)
                });
                // What is under it goes on in it.
                self.homes.insert(n, lane);
            }
            None => self.own_things(n, stretch, &here),
        }
    }

    /// From here on what is read goes on in the text of an element that a box
    /// carries, also where one under that stood in another; or in the running text.
    /// That has what the box for it says of its letters, on the pages of the element `on`, or of the document.
    pub(super) fn go_home(&mut self, within: Option<usize>, on: Option<usize>) {
        let home = within.and_then(|n| self.homes.get(&n).copied());
        (self.box_, self.lane) = home.unwrap_or_else(|| {
            let pages = on.and_then(|on| self.settled[on].pages.as_ref()).unwrap_or(&self.out.pages);
            (self.given_as(pages.text.clone()), Lane::Text)
        });
    }

    /// What a box says of its letters, by its number among all that is said so.
    fn given_as(&mut self, said: Said) -> usize {
        self.given.iter().position(|given| *given == said).unwrap_or_else(|| {
            self.given.push(said);
            self.given.len() - 1
        })
    }

    /// What an element is called by what the design says of all like it: the
    /// id of what it is, or how deep it stands in a document with no levels.
    fn like(&self, stretch: &Stretch) -> String {
        stretch.is.as_ref().map_or_else(|| format!("level-{}", stretch.level), |is| is.id.to_string())
    }

    fn own_things(&mut self, n: usize, stretch: &Stretch<'a>, here: &Settled) {
        let from = self.out.items.len();
        self.element = self.out.elements.len();
        let id: Option<Arc<str>> = stretch.element.map(Into::into);
        let place = Place { element: id.clone(), steps: Vec::new() };
        let number = self.headings[n].clone();
        let together = self.together(stretch);
        let heading = stretch.may_be_numbered().then(|| {
            let (style, depth, _) = heading_style(stretch);
            (self.design.at_depth(&style, depth), self.name_under(stretch).look.clone())
        });
        let sign = (number.is_some() && heading.is_some()).then(|| {
            let (style, _, _) = heading_style(stretch);
            let under = self.name_under(stretch);
            let look = self.number_look(&under, &style, &place.to(Step::Name));
            (style, look)
        });
        self.out.elements.push(Element {
            heading,
            sign,
            id,
            is: stretch.is.clone(),
            like: self.like(stretch),
            name: stretch.name.map(plain).unwrap_or_default(),
            printed: stretch.heading.is_some() || stretch.name.is_none(),
            own: OwnDetails::of(stretch),
            number: number.as_ref().map(|w| w.number.clone()),
            numbered: stretch.said(self.design).numbered.unwrap_or(NumberShown::Never),
            together,
            authors: stretch.said(self.design).authors.unwrap_or_default(),
            listed: self.listed_plain(n),
            level: stretch.by_tree.as_ref().map_or(stretch.level, |there| there.level),
            depth: stretch.depth,
            items: from..from,
            over: here.over,
            on: here.on,
            pages: here.pages.clone().map(Arc::new),
            design: self.by,
            apart: stretch.apart,
            in_own: here.text.is_some(),
            notes: false,
        });
        if here.again {
            (self.noted, self.counted) = ([0; 2], Some(n));
        }
        // The style of its text: what it is as a part, or what the box says that it stands in.
        let boxed = self.given[self.box_].get(TEXT_STYLE).and_then(Value::as_str).map(str::to_owned);
        self.text = stretch.said(self.design).text.or(boxed).unwrap_or_else(|| TEXT.into());

        let mut items = Vec::new();
        if let Some(pages) = &here.pages {
            let begins = pages.begins.unwrap_or_default().max(Begins::Page);
            items.push(self.item(place.clone(), "opening".into(), What::Opening(begins)));
        }
        // Where it has no pages of its own, the first of it begins where its level says: its name, or the authors that
        // stand over that.
        self.begins = here.begins.filter(|_| here.pages.is_none()).unwrap_or_default();
        self.authors(n, AuthorsAt::Over, &place, &mut items);
        let said = stretch.said(self.design);
        // Each by itself, the number stands in a box of its own on the first page of the element, where that has one,
        // and its name without it; one that shows no number leaves that box empty.
        let number_box = here.number.as_ref().filter(|_| together == Together::Apart);
        let number = match number_box {
            Some(taken) => {
                if let Some(written) = &number {
                    let read = |reader: &mut Self| reader.number_alone(stretch, written);
                    items.extend(self.carry(taken, Cargo::Number, here.on, read));
                }
                None
            }
            None => number,
        };
        // A name that is not there, or is not printed, leaves the number to stand alone.
        let alone = || number.as_ref().map(|_| &[][..]);
        let mut headed = false;
        // Of an element over this whose name is not printed either, and which nothing has come of yet.
        let room = self.room.take().filter(|room| room.0 == self.lane).map(|room| room.1);
        if let Some(heading) = stretch.heading.or_else(alone) {
            self.over = room.filter(|_| here.name.is_none());
            let read = |reader: &mut Self| {
                let (style, depth, _) = heading_style(stretch);
                let place = place.to(Step::Name);
                let at_depth = reader.design.at_depth(&style, depth);
                let after = reader.after(&at_depth, reader.before());
                let stands = Stands { depth, after: &after, ..Stands::of(&style) };
                // How the number stands to the name is said of its level; each by itself stands over it where the
                // first page of the element has no box for the number.
                reader.together = Some(if together == Together::Apart { Together::Over } else { together });
                let text = reader.paragraph(&place, stands, heading, number.as_ref(), None);
                reader.together = None;
                let paired = !after.is_empty();
                text.map(|text| {
                    let item = reader.item(place, style, What::Text(text));
                    Item { style: at_depth, opens: true, paired, after, ..item }
                })
            };
            let read = match &here.name {
                Some(taken) => self.carry(taken, Cargo::Name, here.on, read),
                None => read(self),
            };
            headed = read.is_some();
            items.extend(read);
            self.over = None;
        }
        self.begins = Begins::Text;
        self.authors(n, AuthorsAt::Under, &place, &mut items);
        if !headed && !items.iter().any(|item| item.kind == AUTHORS) {
            let own = said.room.filter(|room| *room > 0.0);
            self.room = own.into_iter().chain(room).reduce(f64::max).map(|room| (self.lane, room));
        }
        // After the heading, where its level says so, the page ends, whatever comes next.
        if headed && said.after == Some(After::Page) {
            items.push(self.item(place.clone(), "break".into(), What::Break(BreakKind::Page)));
        }
        if stretch.makes {
            let before = items.len();
            self.makes(n, &place, &mut items);
            // What the program makes says itself what room it has.
            self.room = self.room.filter(|_| items.len() == before);
        }
        self.blocks(stretch.blocks, &place, &mut items);
        self.out.items.extend(items);
        self.out.elements[self.element].items = from..self.out.items.len();
    }

    pub(super) fn item(&self, place: Place, style: String, what: What) -> Item {
        let (element, lane) = (self.element, self.lane);
        let (opens, paired, after, pair, note) = (false, false, String::new(), None, None);
        let (kept, kept_before) = (Vec::new(), 0);
        Item {
            place,
            element,
            kind: style.clone(),
            style,
            opens,
            paired,
            after,
            lane,
            pair,
            note,
            what,
            kept,
            kept_before,
        }
    }

    /// A thing is the name of an element, though a box carries it: the text after it begins as after one.
    fn is_name(&self, item: &Item) -> bool {
        matches!(item.lane, Lane::Box(n) if self.out.carried[n].cargo == Cargo::Name)
    }

    /// The last thing in the row that is of the same text, where the one
    /// that is read now goes on after it.
    /// The line of an element's authors is passed over: what comes after it is
    /// as after its name, as it would be without it.
    pub(super) fn before(&self) -> Option<&Item> {
        let last = self.out.items.iter().rev().find(|i| i.lane == self.lane && i.kind != AUTHORS)?;
        (!matches!(last.what, What::Opening(_))).then_some(last)
    }

    /// What is said of a paragraph for the thing it stands after:
    /// `text-after-heading-scene` for the name of an element of that level or
    /// other part, `text-after-heading-1`, or `text-after-heading` for one at any depth.
    /// The first paragraph after the name of a level or an other part has the
    /// style of its own whether anything is said of it or not, which is based on
    /// that of the level it is like (`Design::base`).
    pub(super) fn after(&self, style: &str, before: Option<&Item>) -> String {
        let Some(before) = before else { return String::new() };
        if before.place.steps == [Step::Name]
            && let Some(is) = &self.out.elements[before.element].is
        {
            let own = format!("{style}-after-heading-{}", is.id);
            let said = self
                .design
                .with_like(&is.id)
                .any(|id| self.design.styles.contains_key(&format!("{style}-after-heading-{id}")));
            if style == kinds::ordinary_in(self.own) || said {
                return own;
            }
        }
        // What the program made of a part is as one thing to what comes after it: the lines of a title block.
        if let [Step::Made(_)] = before.place.steps[..]
            && let Some(is) = &self.out.elements[before.element].is
            && let Some(name) = self.design.style_named(&format!("{style}-after-{}", is.id))
        {
            return name.to_owned();
        }
        let name = [&before.style, &before.kind].map(|of| format!("{style}-after-{of}"));
        name.into_iter().find(|name| self.design.styles.contains_key(name)).unwrap_or_default()
    }

    fn blocks(&mut self, list: &[Block], within: &Place, out: &mut Vec<Item>) {
        let kept = self.all_kept(list, within);
        // No line begins where one of another text ended, as one in a cell of a table that stands in this.
        let outside = std::mem::replace(&mut self.ended, gone_on_from(list, self.own));
        // How far each depth of a list has been counted, and for which sort of points.
        let mut counted: Vec<(u32, Point, u32)> = Vec::new();
        // The points that what comes next may be set in under: in how many steps each is, and how far in its words stand.
        let mut points: Vec<(u32, f64)> = Vec::new();
        for (n, block) in list.iter().enumerate() {
            let place = within.to(Step::Block(n as u32));
            // It is read with what it goes along with.
            if kept.has(n) {
                continue;
            }
            let Block::Paragraph { name, indent, new, done, content, .. } = block else {
                counted.clear();
                points.clear();
                let (before, after) = kept.of(n);
                let with = |reader: &mut Self| {
                    let of = (within, Step::Block as fn(u32) -> Step);
                    let mut all = reader.read_kept(list, before, of);
                    let kept_before = all.len();
                    let room = reader.room.filter(|room| room.0 == reader.lane);
                    if let Some(room) = room.filter(|_| !matches!(block, Block::Break { .. })) {
                        (reader.room, reader.over) = (None, Some(room.1));
                    }
                    let thing = reader.thing(block, &place);
                    reader.over = None;
                    if thing.is_none() {
                        reader.room = reader.room.or(room);
                    }
                    all.extend(reader.read_kept(list, after, of));
                    match thing {
                        // What is left alone of several beside each other stands as any that was written so.
                        Some((_, What::Row(mut row))) if row.len() == 1 => {
                            let mut one = row.remove(0);
                            let own = std::mem::take(&mut one.kept_before);
                            all.splice(kept_before..kept_before, std::mem::take(&mut one.kept));
                            with_kept(one, all, kept_before + own)
                        }
                        Some((style, what)) => with_kept(reader.item(place.clone(), style, what), all, kept_before),
                        // What cannot be shown leaves them to stand by themselves.
                        None => all,
                    }
                };
                match (self.box_of(block, &place), block) {
                    (Some((taken, cargo)), _) => {
                        let items = self.carry(&taken, cargo, None, with);
                        if within.steps.is_empty() { out.extend(items) } else { self.loose.extend(items) }
                    }
                    (None, Block::Parallel { left, right }) => self.beside_each_other(left, right, &place, out),
                    (None, _) => out.extend(with(self)),
                }
                if within.steps.is_empty() {
                    out.append(&mut self.loose);
                }
                continue;
            };
            let facts = kinds::facts(name, self.own);
            let name = kinds::here(name, self.own);
            if facts.unprinted {
                continue;
            }
            let mut number = None;
            let mut within_others = 0;
            points.retain(|point| point.0 < *indent);
            let listed = facts.point;
            if let Some(sort) = listed {
                // The number that it was given by hand.
                let given = content.first().and_then(Mark::of).and_then(|m| m.number);
                let given: String = given.unwrap_or_default().chars().filter(char::is_ascii_digit).collect();
                counted.retain(|c| c.0 <= *indent);
                let before = counted.iter().position(|c| c.0 == *indent);
                let goes_on = before.map(|b| counted.remove(b)).filter(|c| !new && c.1 == sort).map(|c| c.2 + 1);
                let here = given.parse().ok().or(goes_on).unwrap_or(1).max(1);
                // A list with numbers is as deep as there are lists with numbers over it: one in a list with dots is the first.
                if sort == Point::Number {
                    within_others = counted.iter().filter(|c| c.0 < *indent && c.1 != sort).count() as u32;
                }
                counted.push((*indent, sort, here));
                number = Some(here);
            } else {
                counted.clear();
            }
            let style = self.style_of_kind(name, *done);
            let before = match out.iter().rev().find(|i| (i.lane == self.lane || self.is_name(i)) && i.kind != AUTHORS)
            {
                None if within.steps.is_empty() => self.before(),
                before => before.filter(|i| !matches!(i.what, What::Opening(_))),
            };
            let after = self.after(&style, before);
            let depth = Some(*indent + 1 - within_others);
            let point = points.last().filter(|_| listed.is_none()).map(|&(steps, words)| (words.to_bits(), steps));
            let set = Set { number, depth, point };
            // The first thing of an element whose name is not printed has the room before that over it.
            self.over = self.room.filter(|room| room.0 == self.lane).map(|room| room.1);
            let item = self.one_paragraph(block, place, set, (None, after));
            self.over = None;
            let Some(mut item) = item else { continue };
            self.room = None;
            if let What::Text(text) = &item.what
                && listed.is_some()
            {
                points.push((*indent, text.ready.look.indent_start));
            }
            if let What::Text(text) = &mut item.what {
                text.broken = self.broken(&style, &text.ready.look.clone(), out);
            }
            out.push(item);
        }
        self.ended = outside;
    }

    /// The style of a paragraph of a kind, `done` where that is a point to tick which is ticked. The ordinary kind has the
    /// style that text has here.
    fn style_of_kind(&self, name: &str, done: bool) -> String {
        if name == kinds::ordinary_in(self.own) && self.text != TEXT {
            return self.text.clone();
        }
        if !done || kinds::point_of(name, self.own) != Some(Point::Tick) {
            return name.to_owned();
        }
        let ticked = |kind: &str| format!("{kind}-done");
        let own = ticked(name);
        if self.design.styles.contains_key(&own) { own } else { ticked(Point::Tick.kind()) }
    }

    /// One paragraph of a text, with how it is set where it stands, and the style that is said of it for what it
    /// stands after; nothing of one with nothing in it. It is set in the style that is given, or else in that of its kind.
    pub(super) fn one_paragraph(
        &mut self,
        block: &Block,
        place: Place,
        Set { number, depth, point }: Set,
        (style, after): (Option<String>, String),
    ) -> Option<Item> {
        let Block::Paragraph { name, indent, done, content, .. } = block else { return None };
        let facts = kinds::facts(name, self.own);
        if facts.unprinted {
            return None;
        }
        let name = kinds::here(name, self.own);
        let listed = facts.point.is_some();
        let style = style.unwrap_or_else(|| self.style_of_kind(name, *done));
        let depth = depth.unwrap_or(*indent + 1);
        let stands = Stands { style: &style, depth, steps: *indent, point, after: &after };
        let look = self.under_by_hand(stands, &place).look.clone();
        let sign = (listed || content.is_empty() && !facts.is_caption).then(|| {
            let sign = Sign::read(&look.sign, self.language);
            match number.filter(|_| look.numbered) {
                Some(number) => sign.write(&[number]),
                None => Written { whole: look.sign.clone(), ..Default::default() },
            }
        });
        let sign = sign.filter(|s| !s.whole.trim().is_empty());
        let text = self.paragraph(&place, stands, content, sign.as_ref(), Some(name))?;
        // A kind whose look has a sign that is none of a list, as a break in the text.
        let is_text = listed || facts.is_caption || name == kinds::ordinary_in(self.own);
        let opens = !is_text && !look.sign.trim().is_empty();
        let kind = if listed { "list".to_owned() } else { style.clone() };
        let item = self.item(place, self.design.at_depth(&style, depth), What::Text(text));
        Some(Item { kind, opens, paired: !after.is_empty(), after, ..item })
    }

    /// Two texts that stand beside each other, in the box of the text they are in.
    fn beside_each_other(&mut self, left: &[Block], right: &[Block], place: &Place, out: &mut Vec<Item>) {
        let pair = self.pairs;
        self.pairs += 1;
        for (n, side) in [left, right].into_iter().enumerate() {
            let before = (self.box_, self.lane);
            if n == 1 {
                self.lane = Lane::Right;
            }
            let mut items = Vec::new();
            self.blocks(side, &place.to(Step::Side(n as u32)), &mut items);
            if items.is_empty() {
                items.push(self.item(place.to(Step::Side(n as u32)), TEXT.into(), What::Empty));
            }
            (self.box_, self.lane) = before;
            out.extend(items.into_iter().map(|item| Item { pair: item.pair.or(Some(pair)), ..item }));
        }
    }

    /// What is no paragraph, with its style.
    fn thing(&mut self, block: &Block, place: &Place) -> Option<(String, What)> {
        Some(match block {
            Block::Paragraph { .. } => return None,
            Block::Break { what } => ("break".into(), What::Break(*what)),
            // Read where it stands in the row; it is in no row of things beside each other.
            Block::Parallel { .. } => return None,
            Block::Row { items } => {
                let within = (place, Step::Of as fn(u32) -> Step);
                let mut all = Vec::new();
                let mut gone = false;
                let outside = std::mem::replace(&mut self.ended, gone_on_from(items, self.own));
                for (n, from, to) in self.beside_in_row(items, place) {
                    let place = place.to(Step::Of(n as u32));
                    let read = |reader: &mut Self| {
                        let mut kept = reader.read_kept(items, from..n, within);
                        let kept_before = kept.len();
                        let thing = reader.thing(&items[n], &place);
                        kept.extend(reader.read_kept(items, n + 1..to, within));
                        thing.map(|(style, what)| Item { kept, kept_before, ..reader.item(place.clone(), style, what) })
                    };
                    match self.box_of(&items[n], &place) {
                        Some((taken, cargo)) => {
                            let item = self.carry(&taken, cargo, None, read);
                            self.loose.extend(item);
                            gone = true;
                        }
                        None => all.extend(read(self)),
                    }
                }
                self.ended = outside;
                if gone && all.is_empty() {
                    return None;
                }
                (TEXT.into(), What::Row(all))
            }
            Block::Equation { id, tex, align, .. } => {
                let under = self.under(Stands::of("equation"));
                let under = self.with_room(under);
                let family = self.design.formulas();
                let set =
                    self.asked.formula(true, tex).and_then(|typst| formula::set(typst, &under.look, family, true));
                let Some(formula) = set else {
                    // One that could not be read stands as it was written.
                    let mut ready = Ready::new(under.look.clone());
                    ready.made(tex.trim(), &without_capitals(&under.look), 0);
                    if tex.trim().is_empty() {
                        return None;
                    }
                    let text = Text::of(ready.done());
                    return Some(("equation".into(), What::Text(text)));
                };
                let parts = self.asked.parts(true, tex);
                let parts = parts.and_then(|parts| formula::parts(&parts, &under.look, family, true));
                let (id, look, align) = (id.clone(), under.look.clone(), *align);
                let parts = parts.unwrap_or_default();
                let stands = self.design.standing(&under.said);
                let caption = (stands.caption_at, stands.caption_room);
                ("equation".into(), What::Formula(Formula { id, look, formula, parts, align, caption }))
            }
            Block::Figure { id, file, extension, name, alt, width, align, wrap } => {
                let extension = extension.trim_start_matches('.').to_ascii_lowercase();
                // The whole width is what a picture has of which nothing was said.
                let mut wide = (1..100).contains(width).then(|| f64::from(*width) / 100.0);
                let by_hand = self.adjusting.whole(On::Picture, place);
                // In a cell no text goes round it.
                let wrap = if place.is_in_cell() { Some(false) } else { *wrap };
                let (look, stands, _) = self.standing(FIGURE, (*align, wrap, &mut wide), &by_hand);
                let made = (Cleared::of(&stands), Toned::of(&stands));
                let own = OwnWidth::of(&by_hand, &stands);
                let picture = Picture {
                    id: id.clone(),
                    file: file.clone(),
                    seen: self.pictures.and_then(|folder| picture::load(folder, (file, &extension), alt, made)),
                    name: name.clone(),
                    alt: alt.clone(),
                    wide,
                    own,
                    look,
                    stands,
                };
                (FIGURE.into(), What::Picture(picture))
            }
            Block::Table(table) => {
                let mut wide = (1..=100).contains(&table.width).then(|| f64::from(table.width) / 100.0);
                let by_hand = self.adjusting.whole(On::Table, place);
                let (look, stands, under) = self.standing(TABLE, (table.align, table.wrap, &mut wide), &by_hand);
                // Where nobody says how much of the width of the text it takes, it is as wide as it needs.
                let wide = wide.or_else(|| under.said.get("wide").and_then(Value::as_f64));
                let own = OwnWidth::of(&by_hand, &stands);
                let parts = Parts::read(&under.said);
                let ruled = Ruled::of(self.design, &under.said, &parts);
                let rows = self.cells(table, place, &parts, &by_hand);
                let empty = self.under(Stands::of("cell")).look.line_spacing;
                let id = table.id.clone();
                (TABLE.into(), What::Table(Table { id, rows, wide, own, look, stands, ruled: Arc::new(ruled), empty }))
            }
        })
    }

    /// The cells of a table, with what is said of parts of it.
    fn cells(
        &mut self,
        table: &glaukopis_document::Table,
        place: &Place,
        parts: &Parts,
        by_hand: &[&Said],
    ) -> Vec<Vec<Cell>> {
        let spans: Vec<Vec<(usize, usize)>> = table
            .rows
            .iter()
            .map(|row| row.iter().map(|cell| (cell.colspan.into(), cell.rowspan.into())).collect())
            .collect();
        let spread = if parts.is_empty() { Vec::new() } else { cells::spread(&spans) };
        let on_the_page: Vec<Parts> = by_hand.iter().map(|said| Parts::read(said)).collect();
        let text = self.text.clone();
        let mut owns: HashMap<String, Arc<Own>> = HashMap::new();
        let mut rows = Vec::new();
        for (r, row) in table.rows.iter().enumerate() {
            let mut cells = Vec::new();
            for (c, cell) in row.iter().enumerate() {
                let style = if cell.header { "cell-head" } else { "cell" };
                self.text = style.into();
                let before = self.box_;
                let at = spread.get(r).and_then(|row| row.get(c));
                let own = at.map(|at| parts.of(at, c)).filter(|said| !said.is_empty());
                if cell.align.is_some() || own.is_some() {
                    let mut said = self.given[before].clone();
                    // Where the writer said how the cell stands, all that is in it does so, unless the page says otherwise.
                    let align = cell.align.map(|align| match align {
                        Stand::Left => "start",
                        Stand::Center => "middle",
                        Stand::Right => "end",
                    });
                    if let Some(align) = align {
                        said.insert("align".into(), align.into());
                    }
                    if let Some((own, at)) = own.as_ref().zip(at) {
                        let is_there = |parts: &Parts| parts.says(at, c, "align").is_some();
                        let holds = align.is_none() || on_the_page.iter().any(is_there);
                        let of_text = own.iter().filter(|(name, _)| !cells::is_of_cell(name));
                        let of_text = of_text.filter(|(name, _)| *name != "align" || holds);
                        cells::lay(&mut said, &of_text.map(|(name, value)| (name.clone(), value.clone())).collect());
                    }
                    self.give(&said);
                }
                let look = self.under(Stands::of(style)).look.clone();
                let mut items = Vec::new();
                self.blocks(&cell.content, &place.to(Step::Cell(r as u32, c as u32)), &mut items);
                self.box_ = before;
                cells.push(Cell {
                    items,
                    columns: cell.colspan.max(1),
                    rows: cell.rowspan.max(1),
                    head: cell.header,
                    look,
                    style,
                    own: own.map(|said| {
                        // Most of the cells of a column are said the same of.
                        let key = serde_json::to_string(&said).unwrap_or_default();
                        owns.entry(key).or_insert_with(|| Arc::new(Own::read(said, self.design))).clone()
                    }),
                });
            }
            rows.push(cells);
        }
        self.text = text;
        rows
    }

    /// How a picture or a table stands, by its style and by what the writer
    /// said of it alone: at which side, whether the text goes beside it, and
    /// how wide it is. What was said by hand on the page holds over both.
    pub(super) fn standing(
        &mut self,
        style: &str,
        (align, wrap, wide): (Option<Stand>, Option<bool>, &mut Option<f64>),
        by_hand: &[&Said],
    ) -> (Arc<Look>, Arc<Standing>, Rc<Under>) {
        let says = |name: &str| by_hand.iter().any(|said| said.contains_key(name));
        let (align, wrap) = (align.filter(|_| !says("align")), wrap.filter(|_| !says("around")));
        *wide = wide.filter(|_| !says("wide"));
        let under = self.under(Stands::of(style));
        let mut under = self.with_room(under);
        if !by_hand.is_empty() {
            under = self.laid(&under, by_hand);
        }
        let mut look = (*under.look).clone();
        let mut stands = self.design.standing(&under.said);
        // As wide as the writer said of it in the text, but where that is said on the page.
        if wide.is_some() && !by_hand.iter().any(|said| said.get("width").is_some_and(Value::is_number)) {
            stands.width = None;
        }
        match align {
            Some(Stand::Left) => look.align = Align::Start,
            Some(Stand::Center) => look.align = Align::Middle,
            Some(Stand::Right) => look.align = Align::End,
            None => {}
        }
        match wrap {
            Some(false) => stands.around = Around::None,
            Some(true) if stands.around == Around::None => stands.around = Around::Shape,
            _ => {}
        }
        // Text goes on one side of a picture: one that is said to stand in the middle has none beside it.
        if align == Some(Stand::Center) {
            stands.around = Around::None;
        } else if stands.around != Around::None && align.is_none() && look.align == Align::Middle {
            look.align = Align::End;
        }
        if stands.around != Around::None {
            // There is to be room for text beside it.
            stands.wide = stands.wide.min(BESIDE_TEXT);
        }
        // And as much of the width of the text.
        stands.wide = wide.unwrap_or(stands.wide);
        (Arc::new(look), Arc::new(stands), under)
    }

    // ---- a paragraph

    /// A paragraph ready for its lines, of a kind where it is one of a text; nothing for one with nothing in it.
    pub(super) fn paragraph(
        &mut self,
        place: &Place,
        stands: Stands,
        content: &[Inline],
        sign: Option<&Written>,
        kind: Option<&str>,
    ) -> Option<Text> {
        let style = stands.style;
        let under = self.under(stands);
        let mut under = self.with_room(under);
        let mut by_hand = self.adjusting.whole(On::Paragraph, place);
        let begins = (place.steps == [Step::Name]).then(|| name_begins(self.begins));
        if let Some(begins) = &begins {
            by_hand.insert(0, begins);
        }
        if !by_hand.is_empty() {
            under = self.laid(&under, &by_hand);
        }
        let mut ready = Ready::new(under.look.clone());
        // A number under its name comes after it.
        let under_it = self.together == Some(Together::Under) && !content.is_empty();
        // The number of a name has what was said of it alone.
        let name = (place.steps == [Step::Name]).then_some(place);
        let apart = match sign {
            Some(_) if under_it => None,
            Some(sign) => self.signed(&mut ready, (&under, name), style, sign, !content.is_empty()),
            None => None,
        };
        // By its kind, or by the style of a kind that its box says it is of. A name is of none.
        let as_written = |of: &str| kinds::is_there(of, self.own) && kinds::is_as_written(of, self.own);
        let mut here = Here {
            place: place.clone(),
            source: 0,
            spaces: kind.into_iter().chain([style]).any(as_written),
            of_name: place.steps == [Step::Name],
            fresh: true,
            beside: Vec::new(),
            numbers: self.numbers_in(place),
            come: Vec::new(),
            begin: 0,
            inset: 0.0,
            kind,
            lead: under.look.lead_words,
            words: self.words_at(place),
            before: String::new(),
            made: false,
        };
        // What stands about its words is there where it has any, and nothing of it where it has none.
        let about = [(&under.look.sign_before, false), (&under.look.sign_after, true)];
        let [before, after] = about.map(|(said, is_after)| kinds::about_words(said, is_after, self.language));
        let mut has_words = has_words(content);
        // A field may come to nothing, and then nothing stands about it.
        let asks = has_words.is_none() && !(before.is_empty() && after.is_empty());
        let bare = asks.then(|| ready.clone());
        if has_words != Some(false) {
            here.before.clone_from(&before);
        }
        self.inlines(&mut ready, &under, content, &mut here);
        if let Some(bare) = bare {
            let words = ready.text[bare.text.len()..].trim_start();
            if words.strip_prefix(before.trim()).unwrap_or(words).trim().is_empty() {
                (ready, has_words) = (bare, Some(false));
            }
        }
        if has_words != Some(false) && !after.is_empty() {
            ready.given(&after, &under.look, here.source);
        }
        kept_with_words(&mut ready);
        if let Some(sign) = sign.filter(|_| under_it) {
            let look = match name {
                Some(name) => self.number_look(&under, style, name),
                None => self.sign_look(&under, style),
            };
            ready.given("\n", &under.look, 0);
            let from = ready.text.len();
            ready.given(&sign.whole, &look, 0);
            ready.places.whole.push(from..ready.text.len());
        }
        // Of what is the same on every page a paragraph is not there where all that its fields say comes to nothing.
        if self.is_same() && ready.says == Some(false) && ready.fields.is_empty() {
            return None;
        }
        // A list keeps an item that nothing is written in, as the writer sees it stand there; and so is the paragraph there
        // that is being written in.
        if ready.text.trim().is_empty() && apart.is_none() {
            if self.writes != Some(place) {
                return None;
            }
            ready.given("\u{200b}", &under.look, 0);
        }
        self.adjust(&mut ready, place);
        self.letters += ready.text.len();
        let numbered = self.out.numbered.may_number(place.element.as_deref(), &place.steps);
        let above = self.above(&ready, place);
        let ready = Arc::new(ready.done());
        Some(Text { ready, sign: apart, beside: here.beside, numbered, above, broken: None })
    }

    // ---- numbers of numberings

    /// Every number of a numbering in a paragraph that is printed, and those of which only the pages know whether they are,
    /// where it stands at such a position: by which it is told, the letter it stands with, and what is printed.
    fn numbers_at(&self, place: &Place, at: NumberPosition) -> Vec<(u32, u32, Reached, Option<String>)> {
        let numbered = &self.out.numbered;
        let (element, steps) = (place.element.as_deref(), place.steps.as_slice());
        let printed = numbered.numbers(element, steps).iter().filter(|one| one.number.position == at);
        let printed = printed.filter_map(|one| Some((one.at, one.with, one.n, Some(one.number.printed.clone()?))));
        let position =
            |unit: &&Unit| unit.said.position.unwrap_or_else(|| numbered.numberings()[unit.n].position()) == at;
        let waiting = numbered.waiting(element, steps).filter(position);
        printed.chain(waiting.map(|unit| (unit.at, unit.with, unit.n, None))).collect()
    }

    /// The numbers that stand in a paragraph.
    fn numbers_in(&self, place: &Place) -> Vec<InText> {
        let numberings = self.out.numbered.numberings();
        let all = self.numbers_at(place, NumberPosition::Text).into_iter();
        let mut all: Vec<InText> = all
            .map(|(at, _, n, printed)| InText { at, n, is_place: numberings[n].numbers == Numbers::Places, printed })
            .collect();
        all.sort_by_key(|one| one.at);
        all
    }

    /// The numbers that stand over lines of a paragraph.
    fn above(&self, ready: &Ready, place: &Place) -> Vec<Above> {
        let numbers = self.numbers_at(place, NumberPosition::Above).into_iter();
        let height = |n: Reached| {
            let look = &self.out.asides.numbers[n];
            // The room under it is what is said of numbers, and not that of the text.
            let own = &self.out.numbered.numberings()[n].look;
            let of_style = || self.design.styles.get(NUMBER_MARGIN).and_then(|said| said.get("after"));
            let under = own.get("after").or_else(of_style).and_then(Value::as_f64).unwrap_or(0.0);
            look.line_spacing + under
        };
        numbers.map(|(_, with, n, _)| Above { at: ready.place(with), n, height: height(n) }).collect()
    }

    /// Puts in the numbers that stand where one has come to, in the order of the numberings.
    fn put_numbers(&mut self, ready: &mut Ready, under: &Under, here: &mut Here) {
        if here.come.is_empty() {
            return;
        }
        let numbered = self.out.numbered.clone();
        let element = here.place.element.as_deref();
        let order = numbered.all_reaching(element);
        let mut come = std::mem::take(&mut here.come);
        come.sort_by_key(|(one, _)| order.iter().position(|n| *n == one.n));
        for (InText { at, n, is_place, printed }, marks) in come {
            let look = self.number_look_of(under, NUMBER_TEXT, n, &marks);
            let begin = ready.text.len();
            let came = if is_place { Came::Thing } else { Came::Nothing };
            match printed {
                Some(words) if is_place => ready.made(&words, &look, at),
                Some(words) => ready.given(&words, &look, at),
                None => {
                    let late = Late::Numbered(Arc::new(NumberOf { place: here.place.clone(), at, n }));
                    ready.field(&numbered.instead(element, n, false), late, &look, at, came);
                }
            }
            if begin < ready.text.len() {
                here.fresh = false;
                ready.numbers.push(NumberIn { range: begin..ready.text.len(), at, n });
                ready.sign(begin..ready.text.len(), NUMBER_TEXT, &look);
                stands_at(ready, begin, &marks, here);
            }
        }
    }

    /// The sign before a paragraph of a style is one that the window is told of by itself: the number of a note, and the
    /// sign or the number of a point in a list.
    fn has_small_sign(&self, style: &str) -> bool {
        let kind = style.strip_suffix("-done").unwrap_or(style);
        ["note", "note-apart", "endnote", "endnote-apart"].contains(&style) || kinds::point_of(kind, self.own).is_some()
    }

    /// Puts the sign of a paragraph first in it, or gives it back where it stands apart.
    pub(super) fn signed(
        &mut self,
        ready: &mut Ready,
        (under, name): (&Under, Option<&Place>),
        style: &str,
        sign: &Written,
        more: bool,
    ) -> Option<Arc<Ready>> {
        let is_small = self.has_small_sign(style);
        let waits = self.waits.take();
        if under.look.sign_apart {
            let apart = self.apart(under, style, &sign.whole, waits);
            if is_small {
                ready.sign(0..0, &format!("{style}-sign"), &apart.look);
            }
            return Some(apart);
        }
        let look = match name {
            Some(name) => self.number_look(under, style, name),
            None => self.sign_look(under, style),
        };
        put_sign(ready, &sign.whole, waits, &look);
        if is_small {
            ready.sign(0..ready.text.len(), &format!("{style}-sign"), &look);
        }
        // “Figure 5” is on one line, however narrow the caption.
        ready.places.whole.push(0..ready.text.len());
        // Of a name, whether the number stands over it was worked out already (`together`).
        let over = self.together.map_or(under.look.sign_over, |together| together == Together::Over);
        if more && over {
            ready.given("\n", &under.look, 0);
        } else if more {
            ready.places.gaps.insert(ready.text.len(), under.look.sign_room);
            // It is no space between words, and no line ends at it.
            ready.given("\u{a0}", &under.look, 0);
        }
        None
    }

    pub(super) fn inlines(&mut self, ready: &mut Ready, under: &Under, list: &[Inline], here: &mut Here) {
        // Where a citation stands beside punctuation is the style's to say (`document/beside.rs`).
        let is_note =
            |inline: &Inline| self.asked.citation(inline).is_some_and(|made| made.iter().any(|v| v["t"] == "Note"));
        let moved = beside::placed(list, is_note, self.language).map(|pieces| {
            let each = pieces.into_iter().map(|piece| match piece {
                Piece::Words { text, marks, from } => {
                    (Cow::Owned(Inline::Text { text: text.to_owned(), marks: marks.clone() }), from)
                }
                Piece::Thing { inline, from } => (Cow::Borrowed(inline), Some(from)),
            });
            each.collect::<Vec<_>>()
        });
        let get = |n: usize| match &moved {
            Some(pieces) => pieces.get(n).map(|(inline, _)| &**inline),
            None => list.get(n),
        };
        let begins = here.source;
        self.begin_line(ready, under, get(0), here);
        // At the first line of a paragraph, after what sets that in.
        if !here.before.is_empty() {
            ready.given(&std::mem::take(&mut here.before), &under.look, here.source);
        }
        // How much of the text that comes next has been printed, or is not to be.
        let mut taken = 0;
        for (n, inline) in (0..).map_while(|n| Some((n, get(n)?))) {
            let next = get(n + 1);
            if let Some(pieces) = &moved {
                match (&pieces[n], inline) {
                    ((_, Some(from)), _) => here.source = begins + from,
                    // A blank that nobody wrote, before a citation.
                    ((_, None), Inline::Text { text, marks }) => {
                        let look = self.words_look(under, marks);
                        self.given(ready, text, &look, here);
                        continue;
                    }
                    _ => {}
                }
            }
            // What is no text is as a whole what is said of it by hand.
            if !matches!(inline, Inline::LineMark { .. } | Inline::Place { .. }) {
                self.put_numbers(ready, under, here);
            }
            let by_hand =
                if matches!(inline, Inline::Text { .. }) { vec![] } else { by_hand(&here.words, here.source) };
            let laid = (!by_hand.is_empty()).then(|| self.laid(under, &by_hand));
            let under = laid.as_deref().unwrap_or(under);
            match inline {
                Inline::Text { text, marks } => {
                    let taken = std::mem::take(&mut taken).min(text.len());
                    here.source += utf16(&text[..taken]);
                    let text = &text[taken..];
                    let look = self.words_look(under, marks);
                    // What stands about the words of a kind stands about a whole stretch of them, whatever else is said of some.
                    let own = self.own;
                    let kind = kind_of(marks, own).filter(|_| !text.is_empty());
                    let about = kind.map_or([""; 2], |kind| self.design.about_words(kind, own));
                    let is_apart_from = |other: Option<&Inline>| match other {
                        Some(Inline::Text { marks, .. }) => kind_of(marks, own) != kind,
                        _ => true,
                    };
                    if !about[0].is_empty() && is_apart_from(n.checked_sub(1).and_then(get)) {
                        self.given(ready, &kinds::about_words(about[0], false, self.language), &look, here);
                    }
                    let begin = ready.text.len();
                    let lead = lead(ready, text, &mut here.lead);
                    if lead > 0 {
                        let mut marks = marks.clone();
                        marks.insert(LEAD.into(), true.into());
                        let from = ready.text.len();
                        self.marked(ready, under, &text[..lead], &marks, here);
                        let look = self.words_look(under, &marks);
                        ready.sign(from..ready.text.len(), LEAD, &look);
                    }
                    self.marked(ready, under, &text[lead..], marks, here);
                    link(ready, begin, marks);
                    stands_at(ready, begin, marks, here);
                    if let Some(style) = self.style_of(marks).filter(|_| begin < ready.text.len()) {
                        ready.styles.push((begin..ready.text.len(), style.to_owned()));
                    }
                    if !about[1].is_empty() && is_apart_from(next) {
                        self.given(ready, &kinds::about_words(about[1], true, self.language), &look, here);
                    }
                    continue;
                }
                Inline::Citation { marks, .. } => {
                    let begin = ready.text.len();
                    match self.asked.citation(inline).map(<[Value]>::to_vec) {
                        Some(made) => {
                            self.listed = self.asked.listed(inline);
                            taken = self.cited(ready, under, (&made, marks), next, here);
                            self.listed = None;
                        }
                        None if here.made => {}
                        None => {
                            let look = self.words_look(under, &mark("strong"));
                            self.made(ready, &term(self.language, "document-reference-not-found"), &look, here);
                        }
                    }
                    stands_at(ready, begin, marks, here);
                }
                Inline::Math { tex, marks } => {
                    let begin = ready.text.len();
                    let look = self.thing_look(under, "formula", marks);
                    let family = self.design.formulas();
                    let parts = self.asked.parts(false, tex);
                    let parts = parts.and_then(|parts| formula::parts(&parts, &look, family, false));
                    let whole = self.asked.formula(false, tex);
                    let whole = || whole.and_then(|typst| formula::set(typst, &look, family, false));
                    match (parts, whole()) {
                        // Its parts, where the writer said it may break: a line ends between two of them only where
                        // no line has room for it whole.
                        (Some(parts), Some(_)) => {
                            parts.into_iter().for_each(|part| ready.thing(part, &look, here.source));
                            ready.places.close.push(begin..ready.text.len());
                            here.fresh = false;
                        }
                        (_, Some(thing)) => {
                            ready.thing(thing, &look, here.source);
                            here.fresh = false;
                        }
                        (_, None) => self.made(ready, tex.trim(), &without_capitals(&look), here),
                    }
                    stands_at(ready, begin, marks, here);
                }
                Inline::CrossRef { target, form, numbering, marks } => {
                    let form = (*form, numbering.as_deref());
                    self.pointer(ready, under, (target, form, marks), here);
                }
                Inline::Footnote { .. } | Inline::Place { .. } if here.made => continue,
                Inline::Footnote { content, place } => {
                    if !content.is_empty() {
                        self.note(ready, under, Contents::Written(content), *place, here);
                    }
                }
                Inline::Field { .. } => self.field(ready, under, inline, here),
                Inline::Place { marks, .. } => {
                    let at = here.source;
                    let its = |one: &&InText| one.is_place && one.at == at;
                    here.come.extend(here.numbers.iter().filter(its).map(|one| (one.clone(), marks.clone())));
                    // Two texts are kept in step by what a cross-reference to it says, wherever it is printed.
                    let numbered = self.out.numbered.clone();
                    let numbers = numbered.numbers(here.place.element.as_deref(), &here.place.steps);
                    let is_place = |n: Reached| numbered.numberings()[n].numbers == Numbers::Places;
                    let said = numbers.iter().filter(|one| one.at == at && is_place(one.n));
                    ready.marks.extend(said.filter_map(|one| Some((one.number.said()?.to_owned(), ready.text.len()))));
                }
                Inline::Break if here.made => {
                    self.words(ready, " ", &under.look, here);
                    continue;
                }
                Inline::Break => {
                    self.end_line(ready, here);
                    ready.made("\n", &under.look, here.source);
                    here.source += 1;
                    self.begin_line(ready, under, next, here);
                    continue;
                }
                // What it says has been read as the line began.
                Inline::LineMark { .. } => {}
            }
            here.source += 1;
        }
        if moved.is_some() {
            here.source = begins
                + list.iter().map(|of| if let Inline::Text { text, .. } = of { utf16(text) } else { 1 }).sum::<u32>();
        }
        self.put_numbers(ready, under, here);
        self.end_line(ready, here);
    }

    /// Puts words in with their marks, and with what was said by hand of some of them.
    fn marked(
        &mut self,
        ready: &mut Ready,
        under: &Under,
        text: &str,
        marks: &BTreeMap<String, Value>,
        here: &mut Here,
    ) {
        let mut rest = text;
        while !rest.is_empty() {
            let at = here.source;
            let ends = here.words.iter().flat_map(|words| [words.0, words.1]).filter(|end| *end > at).min();
            let mut units = at;
            let upto = ends.and_then(|end| {
                let is_end = |c: char| {
                    let before = units;
                    units += c.len_utf16() as u32;
                    before >= end
                };
                rest.find(is_end)
            });
            let (now, then) = rest.split_at(upto.unwrap_or(rest.len()));
            let look = self.words_look_with(under, marks, &by_hand(&here.words, at));
            self.words(ready, now, &look, here);
            rest = then;
        }
    }

    /// The style by which some words look otherwise than the text they stand
    /// in: that which is laid last, of those that the design says something of.
    fn style_of<'m>(&self, marks: &'m BTreeMap<String, Value>) -> Option<&'m str> {
        let is_on = |mark: &&str| marks.get(*mark).is_some_and(|v| !v.is_null() && *v != Value::Bool(false));
        let mark = MARKS.iter().rev().find(|mark| is_on(mark) && self.design.styles.contains_key(**mark));
        mark.and_then(|mark| marks.get_key_value(*mark))
            .map(|(mark, _)| mark.as_str())
            .or_else(|| kind_of(marks, self.own))
    }

    // ---- what was said of single places

    /// The words of a text of which something was said by hand.
    fn words_at(&mut self, place: &Place) -> Vec<(u32, u32, &'a Said)> {
        let all = self.adjusting.within(On::Words, place);
        // Where one is divided is said of that word, which may be another now.
        let says_more = |said: &Said| said.keys().any(|name| name != DIVIDED);
        all.iter().filter(|of| says_more(&of.3.said)).for_each(|of| self.adjusting.uses(of.2));
        all.into_iter().map(|(from, to, _, one)| (from, to, &one.said)).collect()
    }

    /// What was asked of how the lines of a paragraph that is read fall, where
    /// its words are those that it was asked of. Of several the last holds.
    fn ask_lines(&mut self, ready: &mut Ready, place: &Place) {
        for (n, one) in self.adjusting.of_lines(place) {
            let Some(more) = one.said.get(MORE_LINES) else { continue };
            let Some(more) = more.as_f64().or_else(|| Some(f64::from(ready.look.more_lines) + asked_by(more)?)) else {
                continue;
            };
            if one.asked.as_ref().is_some_and(|asked| asked.is_all(ready)) {
                ready.ask_lines(more as i32);
                self.adjusting.uses(n);
            }
        }
    }

    /// What was said of the words, the spaces and the lines of a paragraph that
    /// is read. What was asked for in other surroundings does nothing.
    fn adjust(&mut self, ready: &mut Ready, place: &Place) {
        self.ask_lines(ready, place);
        let said = self.adjusting.within(On::Words, place);
        said_of_words(ready, &said).into_iter().for_each(|n| self.adjusting.uses(n));
        let is_there = |ready: &Ready, from: u32, to: u32, one: &Adjusted| {
            from < to && one.asked.as_ref().is_none_or(|asked| asked.is(ready, from, to))
        };
        for (from, to, n, one) in self.adjusting.within(On::Space, place) {
            let at = ready.place(from);
            let (Some(width), true) = (one.said.get("width"), ready.text[at..].starts_with([' ', '\u{a0}'])) else {
                continue;
            };
            if !is_there(ready, from, to, one) {
                continue;
            }
            match (width.as_f64(), asked_by(width)) {
                (Some(width), _) => _ = ready.places.gaps.insert(at, width.max(0.0)),
                (_, Some(by)) => *ready.places.wider.entry(at).or_default() += by,
                _ => continue,
            }
            self.adjusting.uses(n);
        }
        for (from, to, n, one) in self.adjusting.within(On::Line, place) {
            let range = line_of(ready, from, to);
            if range.is_empty() || !is_there(ready, from, to, one) {
                continue;
            }
            if one.said.get("pageEnds") == Some(&Value::Bool(true)) {
                ready.places.pages.push(range.start.midpoint(range.end));
                self.adjusting.uses(n);
            }
            let spaces = |name: &str| one.said.get("spaces")?.get(name)?.as_f64();
            let room = one.asked.as_ref().map(|asked| asked.width);
            let before = one.said.get("before").and_then(|before| before.as_f64().or(asked_by(before)));
            let mut all = Vec::new();
            all.extend(match (room, spaces("over"), spaces("under")) {
                (Some(room), Some(than), _) => Some(Wished::Wider { than, room }),
                (Some(room), _, Some(than)) => Some(Wished::Closer { than, room }),
                _ => None,
            });
            all.extend(before.map(|more| Wished::Over { more, room }));
            if let Some(width) = room.filter(|_| !all.is_empty()) {
                let middle = range.start.midpoint(range.end);
                self.out.asked.push(AskedLine { id: one.id.clone(), place: place.clone(), middle, width });
            }
            if one.said.get("whole") == Some(&Value::Bool(true)) {
                all.push(Wished::Line);
            }
            if all.is_empty() {
                continue;
            }
            if one.said.get("before").is_some_and(Value::is_number) {
                // What is fixed holds over what was asked of that line before it.
                let middle = |wish: &Wish| wish.range.start.midpoint(wish.range.end);
                let here = |wish: &Wish| range.contains(&middle(wish)) && matches!(wish.what, Wished::Over { .. });
                ready.places.wishes.retain(|wish| !here(wish));
            }
            ready.places.wishes.extend(all.into_iter().map(|what| Wish { range: range.clone(), what }));
            self.adjusting.uses(n);
        }
    }

    /// Finds the things that what is said of single pages goes with. A box
    /// that was drawn and names something goes with that where no letter is
    /// said, or one that is in what it names: so it stands where that was
    /// written, and not where it stands itself.
    fn pin(&mut self) {
        let mut pins = Vec::new();
        for (n, one) in self.adjusting.of_pages() {
            let Some(said) = Pin::said(one).filter(|_| one.on != On::After || one.is_page(self.whole)) else {
                continue;
            };
            let named = one.names().and_then(|drawn| self.named_by(&drawn.carries));
            let is_own = |e: &&Element| e.id.as_deref() == Some(&*one.element);
            let lettered = one.from.as_ref().and_then(|from| self.letter_of(&one.element, from));
            let with = |item: usize, id: &Arc<str>| Pin {
                item,
                at: NO_LETTER,
                said: said.clone(),
                goes: Goes::Named(id.clone()),
                here: None,
            };
            let after = named.as_ref().filter(|_| Pin::is_after(one)).and_then(|(_, first, _)| self.text_after(*first));
            let pin = match (lettered, &named) {
                // It goes with the first letter of the text after it, where there is any in the same element.
                _ if after.is_some() => {
                    Pin { item: after.unwrap_or_default(), at: 0, said, goes: Goes::Letter, here: None }
                }
                (Some((item, _)), Some((id, first, lane))) if self.out.items[item].lane == *lane => with(*first, id),
                (Some((item, at)), _) => {
                    let goes = if one.on == On::After { Goes::After } else { Goes::Letter };
                    Pin { item, at, said, goes, here: Pin::here(one) }
                }
                (None, Some((id, first, _))) => with(*first, id),
                // What was drawn and has no letter stands where the text comes to the element that keeps it;
                // one that is kept by the document itself, which is no element of the row, on the first page.
                (None, None) if one.drawn => {
                    let item = self.out.elements.iter().find(is_own).map_or(0, |e| e.items.start);
                    Pin { item, at: NO_LETTER, said, goes: Goes::Place, here: None }
                }
                (None, None) => match Pin::always_on(one) {
                    Some(number) => {
                        Pin { item: 0, at: NO_LETTER, said, goes: Goes::Page(number), here: Pin::here(one) }
                    }
                    None => continue,
                },
            };
            pins.push(pin);
            self.adjusting.uses(n);
        }
        pins.sort_by(|a, b| (a.item, a.at).cmp(&(b.item, b.at)).then_with(|| a.order().total_cmp(&b.order())));
        self.out.pins = pins;
    }

    /// Finds where what is said of the numbers of pages goes: the page with a letter, or where an element begins.
    /// One whose letter or element is gone comes to nothing.
    fn number(&mut self) {
        let mut out = Vec::new();
        let all: Vec<(usize, Adjusted)> = self.adjusting.of_numbers().map(|(n, one)| (n, one.clone())).collect();
        for (n, one) in all {
            let (said, mut holds) = NumbersSaid::of(&one);
            let is_own = |e: &Element| e.id.as_deref() == Some(&*one.element);
            let at = match &one.from {
                Some(from) => {
                    let Some((item, at)) = self.letter_of(&one.element, from) else { continue };
                    holds = holds.min(NumbersHold::On);
                    NumbersAt::Letter(item, at)
                }
                None => match self.out.elements.iter().position(is_own) {
                    Some(element) => NumbersAt::Element(element),
                    None => continue,
                },
            };
            self.adjusting.uses(n);
            out.push(NumbersSaid { id: one.id.clone(), at, said, holds });
        }
        self.out.numbering = out;
    }

    /// Finds where pages began when they were kept. One whose letter is gone
    /// is let go of without a word, as the page is.
    fn keep(&mut self) {
        let mut kept = Vec::new();
        let all: Vec<(usize, Adjusted)> = self.adjusting.of_kept().map(|(n, one)| (n, one.clone())).collect();
        for (n, one) in all {
            self.adjusting.uses(n);
            let Some((item, at)) = one.from.as_ref().and_then(|from| self.letter_of(&one.element, from)) else {
                continue;
            };
            let page = one.said.get("page").and_then(serde_json::Value::as_u64).unwrap_or_default() as usize;
            kept.push(Kept { item, at, page });
        }
        kept.sort();
        kept.dedup_by_key(|k| (k.item, k.at));
        self.out.kept = kept;
    }

    /// The thing in the row that a place in the text of an element is in, and how far into its text.
    fn letter_of(&self, element: &Arc<str>, from: &There) -> Option<(usize, usize)> {
        let is_own = |e: &&Element| e.id.as_ref() == Some(element);
        let mut items = self.out.elements.iter().filter(is_own).flat_map(|e| e.items.clone());
        let is_there = |item: &Item| item.place.steps == from.steps;
        let own = items.find(|&item| {
            let item = &self.out.items[item];
            is_there(item) || item.all_kept().any(is_there)
        });
        // A note of the element may stand at the end of what that is in.
        let is = |item: &Item| item.place.steps == from.steps && item.place.element.as_ref() == Some(element);
        let item = own.or_else(|| self.out.items.iter().position(is))?;
        let at = match &self.out.items[item].what {
            What::Text(text) => text.ready.place(from.at),
            _ => 0,
        };
        Some((item, at))
    }

    /// Finds the places of the halves of ties.
    fn tie(&mut self) {
        let mut halves = Vec::new();
        for (n, one) in self.adjusting.of_ties() {
            let Some(half) = Half::said(one) else { continue };
            let at = match &one.from {
                Some(from) => match self.letter_of(&one.element, from) {
                    Some(at) => Some(at),
                    None => continue,
                },
                None => None,
            };
            halves.push((n, Half { at, ..half }));
        }
        // A half whose other half is gone, as where an element was deleted, ties nothing, and sleeps.
        let mut count: HashMap<(&str, &str), usize> = HashMap::new();
        for (_, half) in &halves {
            *count.entry((&half.tie, &half.element)).or_default() += 1;
        }
        let paired = |half: &Half| count.keys().any(|(tie, element)| *tie == half.tie && **element != *half.element);
        let paired: Vec<bool> = halves.iter().map(|(_, half)| paired(half)).collect();
        for ((n, _), _) in halves.iter().zip(&paired).filter(|(_, paired)| **paired) {
            self.adjusting.uses(*n);
        }
        self.out.halves =
            halves.into_iter().zip(paired).filter(|(_, paired)| *paired).map(|((_, half), _)| half).collect();
    }

    /// What a box names, where that is there: its id, its first thing in the row, and the text it is.
    fn named_by(&self, carries: &Carries) -> Option<(Arc<str>, usize, Lane)> {
        let of = self.out.carried.iter().position(|carried| carried.cargo.is_named_by(carries))?;
        let first = self.out.items.iter().position(|item| item.lane == Lane::Box(of))?;
        Some((carries.given()?.into(), first, Lane::Box(of)))
    }

    /// The first paragraph after a thing of the same element, in the text that it was written in.
    fn text_after(&self, item: usize) -> Option<usize> {
        let (of, lane) = (&self.out.items[item], self.out.items[item].lane);
        let there = self.out.items.iter().enumerate().skip(item + 1);
        let mut there = there.take_while(|(_, one)| one.element == of.element).filter(|(_, one)| one.lane != lane);
        there.find(|(_, one)| matches!(one.what, What::Text(_)) && one.place.steps.len() == 1).map(|(n, _)| n)
    }

    /// Puts words in as they are to be printed: where several spaces stand
    /// together one is, and none where a line begins, but in a kind that is
    /// kept as written, where all stand as they are.
    pub(super) fn words(&mut self, ready: &mut Ready, text: &str, look: &Arc<Look>, here: &mut Here) {
        let mut run = String::new();
        let mut from = here.source;
        for c in text.chars() {
            let at = here.source;
            here.source += c.len_utf16() as u32;
            let space = match c {
                ' ' | '\r' | '\n' | '\u{b}' | '\u{c}' | '\u{85}' | '\u{2028}' | '\u{2029}' => true,
                // One that the program puts in is a space where its style has no tabs.
                '\t' => here.of_name || ((here.spaces || here.made) && ready.look.tabs.is_empty()),
                _ => false,
            };
            let printed = match c {
                '\n' if here.spaces => '\n',
                // A space that stays where a line begins and beside another.
                _ if space && here.spaces => {
                    let before = run.chars().next_back().or(ready.text.chars().next_back());
                    if here.fresh || matches!(before, None | Some(' ' | '\n' | '\u{a0}')) { '\u{a0}' } else { ' ' }
                }
                _ if space => {
                    if here.fresh || run.ends_with(' ') || (run.is_empty() && ready.text.ends_with(' ')) {
                        ready.words(&std::mem::take(&mut run), look, from);
                        from = here.source;
                        continue;
                    }
                    ' '
                }
                _ => c,
            };
            here.fresh = printed == '\n';
            // A tab in what is kept as written is as wide as four letters.
            if c == '\t' && here.spaces && space {
                ready.words(&std::mem::take(&mut run), look, from);
                ready.made("\u{a0}\u{a0}\u{a0}\u{a0}", look, at);
                from = here.source;
                continue;
            }
            // A sign that is as long to the interface as what was written is put in its stead.
            debug_assert_eq!(printed.len_utf16(), c.len_utf16());
            run.push(printed);
        }
        ready.words(&run, look, from);
    }

    /// Puts in words that were made of what stands here.
    pub(super) fn made(&mut self, ready: &mut Ready, text: &str, look: &Arc<Look>, here: &mut Here) {
        if here.made {
            self.words(ready, text, look, here);
        } else if !text.is_empty() {
            ready.made(text, look, here.source);
            here.fresh = false;
        }
    }

    /// Puts in words that came of nothing that stands here.
    fn given(&self, ready: &mut Ready, text: &str, look: &Arc<Look>, here: &mut Here) {
        ready.given(text, look, here.source);
        here.fresh = false;
    }

    // ---- lines that were ended by hand

    fn begin_line(&mut self, ready: &mut Ready, under: &Under, first: Option<&Inline>, here: &mut Here) {
        here.fresh = true;
        let mark = first.and_then(Mark::of);
        if let Some(margin) = mark.and_then(|m| m.margin) {
            let side = self.across_from_numbers(&here.place);
            here.beside.push(Beside { at: ready.text.len(), margin: margin.to_owned(), side });
        }
        here.inset = 0.0;
        if let Some(mark) = mark {
            here.inset = f64::from(mark.indent) * under.look.indent_step;
            if mark.continues {
                // An em apart from the line before, as editions set it.
                here.inset += here.kind.and_then(|kind| self.ended.get(kind)).unwrap_or(&0.0) + under.look.size;
            }
        }
        if here.inset > 0.0 {
            ready.room(here.inset, &under.look, here.source);
        }
        here.begin = ready.text.len();
        let its = |one: &&InText| !one.is_place && one.at == here.source;
        here.come.extend(here.numbers.iter().filter(its).map(|one| (one.clone(), BTreeMap::new())));
    }

    /// The margin that the writer's words beside a line stand in: the right, or where numbers of the text stand there, the
    /// one across from it.
    fn across_from_numbers(&self, place: &Place) -> NumberPosition {
        let numbered = &self.out.numbered;
        let all = numbered.all_reaching(place.element.as_deref()).iter();
        let of_margin = |n: &Reached| match numbered.numberings()[*n].margin() {
            Some(NumberPosition::Right) => Some(NumberPosition::Left),
            Some(NumberPosition::Inner) => Some(NumberPosition::Outer),
            Some(NumberPosition::Outer) => Some(NumberPosition::Inner),
            Some(_) => Some(NumberPosition::Right),
            None => None,
        };
        all.filter_map(of_margin).next().unwrap_or(NumberPosition::Right)
    }

    /// Remembers where a line of a kind ended, where another of that kind begins there. One with no words in it, or with
    /// nothing but the numbers of numberings, is passed over.
    fn end_line(&mut self, ready: &Ready, here: &Here) {
        let Some(ended) = here.kind.and_then(|kind| self.ended.get_mut(kind)) else { return };
        let is_number = |at: usize| ready.numbers.iter().any(|number| number.range.contains(&at));
        let mut line = ready.text[here.begin..].char_indices();
        if line.any(|(at, c)| !c.is_whitespace() && !is_number(here.begin + at)) {
            let set = Shaped::of(ready, here.begin..ready.text.len());
            *ended = here.inset + set.clusters.iter().map(|c| c.width).sum::<f64>();
        }
    }

    // ---- what points elsewhere

    /// Words that point to something, as the document calls it.
    fn pointer(
        &mut self,
        ready: &mut Ready,
        under: &Under,
        (target, (form, numbering), marks): (&str, (RefForm, Option<&str>), &BTreeMap<String, Value>),
        here: &mut Here,
    ) {
        let begin = ready.text.len();
        let look = self.words_look(under, marks);
        let to = To::Thing(target.into());
        match self.targets.get(target) {
            // The number that a numbering has there. Where it has none, there is nothing to say.
            Some(_) if form == RefForm::Numbering => {
                let numbered = self.out.numbered.clone();
                let found = numbering.and_then(|id| Some((id, self.stands_where(target)?)));
                if let Some((id, (element, steps, at))) = found {
                    match numbered.refers(element, &steps, at, id) {
                        Refers::Says(says) => self.made(ready, says, &look, here),
                        Refers::Waits => {
                            let n = numbered.reaching(element, id).unwrap_or_default();
                            let place = Place { element: element.map(Into::into), steps };
                            let late = Late::Refers(Arc::new(NumberOf { place, at, n }));
                            let instead = numbered.instead(element, n, true);
                            ready.field(&instead, late, &look, here.source, Came::Thing);
                            here.fresh = false;
                        }
                        Refers::Nothing => {}
                    }
                }
            }
            Some(target) if form == RefForm::Page || matches!(target, Target::Words) => {
                let of = Late::PageOf(to.clone());
                ready.field(self.noughts, of, &look, here.source, Came::Thing);
                here.fresh = false;
            }
            Some(&Target::Count(n)) => match form {
                RefForm::Number => self.count_alone(ready, n, &look, here),
                _ => self.count_called(ready, n, &look, here),
            },
            // Of one without a number, what such things are called is all that there is to say, and nothing where the number
            // alone is to stand there.
            Some(Target::Thing(written)) => {
                let words = if form == RefForm::Number { &written.number } else { &written.called };
                let words = words.clone();
                self.made(ready, &words, &look, here);
            }
            // A level may be written so that it has no number, by nothing or by a word alone: then it is its name that tells
            // which is meant.
            Some(Target::Element { number: Some(written), .. })
                if form != RefForm::Name && !written.number.is_empty() =>
            {
                let words = if form == RefForm::Number { &written.number } else { &written.called };
                let words = words.clone();
                self.made(ready, &words, &look, here);
            }
            // The words of its name, without what points from it.
            Some(Target::Element { name, .. }) => {
                let name = *name;
                for inline in name {
                    if let Inline::Text { text, marks: own } = inline {
                        let all: BTreeMap<_, _> =
                            marks.iter().chain(own).map(|(name, of)| (name.clone(), of.clone())).collect();
                        let look = self.words_look(under, &all);
                        self.made(ready, text, &look, here);
                    }
                }
            }
            Some(Target::Words) | None => {}
        }
        if ready.text.len() == begin {
            self.astray += 1;
            let look = self.words_look(under, &mark("strong"));
            self.made(ready, "[?]", &look, here);
            return;
        }
        ready.links.push((begin..ready.text.len(), to));
        stands_at(ready, begin, marks, here);
    }

    /// Where what words point to stands: words of a text, or the name of an element.
    fn stands_where(&self, target: &str) -> Option<WhereWords<'a>> {
        let places = self.places.get_or_init(|| {
            let mut all = HashMap::new();
            for stretch in self.row {
                let mut show = |steps: &[Step], line: &'a [Inline]| {
                    places_in(line, steps, &mut |id, steps, at| {
                        all.entry(id).or_insert_with(|| (stretch.element, steps.to_vec(), at));
                    });
                };
                show(&[Step::Name], stretch.name.unwrap_or_default());
                walk_ways(stretch.blocks, &mut Vec::new(), &mut show);
            }
            for id in self.row.iter().filter_map(|stretch| stretch.element) {
                all.entry(id).or_insert_with(|| (Some(id), vec![Step::Name], 0));
            }
            all
        });
        places.get(target).cloned()
    }

    /// A note: its sign here, and its text among the notes.
    fn note(
        &mut self,
        ready: &mut Ready,
        under: &Under,
        contents: Contents,
        stands: Option<NotePlace>,
        here: &mut Here,
    ) {
        let n = self.out.notes.len();
        let usual = self.notes_at();
        let at_end = stands.unwrap_or(usual) == NotePlace::End;
        // Those that the writer set against what the others have are counted by themselves.
        let apart = stands.is_some_and(|stands| stands != usual);
        let style = match (at_end, apart) {
            (false, false) => "note",
            (false, true) => "note-apart",
            (true, false) => "endnote",
            (true, true) => "endnote-apart",
        };
        let number = &mut self.noted[usize::from(apart)];
        *number += 1;
        let number = *number;
        // One that stands at the end has its own number, also where others are called by those of a numbering, and so has one
        // that is to a place without any.
        let called_by = self.design.notes.called_by.as_deref().filter(|_| !at_end);
        let called_by = called_by.and_then(|id| self.called_by(id, &here.place, here.source));
        let by_page = !at_end && called_by.is_none() && matches!(self.of_text().notes.again, DownTo::Page(_));
        let with = (self.settled.get(self.element).and_then(|of| of.text), apart);
        let place = here.place.to(Step::Note(here.source));
        let made = matches!(contents, Contents::Made(_));
        self.out.notes.push(Note {
            place: place.clone(),
            #[cfg(test)]
            number,
            style,
            made,
            text: None,
            at_end: None,
            by_page: None,
        });
        // What a box says of its letters is not said of a note that stands at the end of the text.
        let given = std::mem::take(&mut self.box_);
        self.box_ = if at_end && !self.ends_boxed { 0 } else { given };
        let box_ = self.box_;
        if at_end {
            self.ending.push(Ending { note: n, counted: self.counted });
        }
        let of = self.under_by_hand(Stands::of(style), &place);
        self.box_ = given;
        let written = Sign::read(&of.look.sign, self.language);
        let written = if let Some((whole, _)) = &called_by {
            Written { whole: whole.clone(), called: whole.clone(), number: whole.clone(), ..Written::default() }
        } else if by_page {
            let instead = self.instead_of_number(&written, with, self.letters + ready.text.len());
            self.out.notes[n].by_page = Some(ByPage { with, sign: written });
            instead
        } else {
            written.write(&[number])
        };
        let call = self.named_look(under, "note-call");
        let begin = ready.text.len();
        let before = ready.text[..begin].chars().next_back().filter(|c| !c.is_whitespace());
        if called_by.is_some() {
            // It is of the word before it, and of the line that word is on.
            ready.notes.push((n, begin - before.map_or(0, char::len_utf8)));
        } else {
            ready.notes.push((n, begin));
            if by_page {
                self.late(ready, &written.number, Late::Call(n), &call, here);
            } else {
                self.made(ready, &written.number, &call, here);
            }
            ready.sign(begin..ready.text.len(), "note-call", &call);
            ready.links.push((begin..ready.text.len(), To::Note(n)));
            // The sign is on the line of what it stands after.
            if let Some(before) = before {
                ready.places.whole.push(begin - before.len_utf8()..ready.text.len());
            }
        }
        let sign = (of.look.numbered || called_by.is_some()).then_some(&written);
        // How the number of a name stands to that is nothing to a note that is called in it.
        let together = self.together.take();
        self.waits =
            by_page.then_some(Late::Sign(n)).or(called_by.and_then(|(_, late)| late)).filter(|_| sign.is_some());
        self.box_ = box_;
        let mut text = match contents {
            Contents::Written(list) => self.paragraph(&place, Stands::of(style), list, sign, None),
            Contents::Made(list) => {
                let mut ready = Ready::new(of.look.clone());
                let apart = sign.and_then(|sign| self.signed(&mut ready, (&of, None), style, sign, true));
                let mut within = Here {
                    place,
                    source: 0,
                    fresh: true,
                    beside: Vec::new(),
                    kind: None,
                    lead: 0,
                    words: Vec::new(),
                    before: String::new(),
                    numbers: Vec::new(),
                    come: Vec::new(),
                    ..*here
                };
                self.printed(&mut ready, &of, list, &BTreeMap::new(), &mut within);
                self.letters += ready.text.len();
                Some(Text { sign: apart, ..Text::of(ready.done()) })
            }
        };
        (self.box_, self.together) = (given, together);
        if let (Some(text), Some(_)) = (&mut text, sign) {
            leads_back(text, To::Call(n));
        }
        self.out.notes[n].text = text;
    }

    /// What a note is called by that is to a letter of a paragraph, by the numbering with this id: what a cross-reference to
    /// that says, or what stands in its stead until the pages know it; nothing where it has no number there.
    fn called_by(&self, id: &str, place: &Place, at: u32) -> Option<(String, Option<Late>)> {
        let (numbered, element) = (&self.out.numbered, place.element.as_deref());
        match numbered.refers(element, &place.steps, at, id) {
            Refers::Says(says) => Some((says.to_owned(), None)),
            Refers::Waits => {
                let n = numbered.reaching(element, id)?;
                let late = Late::Refers(Arc::new(NumberOf { place: place.clone(), at, n }));
                Some((numbered.instead(element, n, true), Some(late)))
            }
            Refers::Nothing => None,
        }
    }

    /// What stands in the stead of the number of a note, that is called after so many letters, until its page is known: the
    /// number that it would have if its page began as many letters before it as there are at the least on one, which is
    /// about in the middle of those that it may come to have; with noughts for its figures.
    fn instead_of_number(&mut self, sign: &Sign, with: (Option<usize>, bool), at: usize) -> Written {
        self.called.push((at, with));
        let near = self.called.iter().rev().take_while(|of| of.0 + ON_A_PAGE > at);
        let mut out = sign.write(&[near.filter(|of| of.1 == with).count() as u32]);
        for words in [&mut out.whole, &mut out.number] {
            *words = words.replace(|c: char| c.is_ascii_digit(), "0");
        }
        out
    }

    /// What the reference style made of a citation, words, a note, or both, with the marks that the citation has
    /// among the words: of those a note has none.
    /// Gives back how much of the text that follows was printed with it, or
    /// is not to be printed: the sign of a note stands after the stop that
    /// ends the sentence, close to it, and after a citation that ends with a
    /// full stop there is no other.
    fn cited(
        &mut self,
        ready: &mut Ready,
        under: &Under,
        (made, marks): (&[Value], &BTreeMap<String, Value>),
        next: Option<&Inline>,
        here: &mut Here,
    ) -> usize {
        let following = match next {
            Some(Inline::Text { text, marks }) => Some((text.as_str(), marks)),
            _ => None,
        };
        let note = made.iter().position(|v| v["t"] == "Note");
        let words = &made[..note.unwrap_or(made.len())];
        let words = if note.is_some() { trimmed(words) } else { words };
        self.printed(ready, under, words, marks, here);
        // A name that is printed again has its notes where it stands.
        if here.made && note.is_some() {
            ready.close_up();
            return 0;
        }
        let Some(note) = note else {
            let twice = ready.text.ends_with('.') && following.is_some_and(|(text, _)| text.starts_with('.'));
            return usize::from(twice);
        };
        ready.close_up();
        let mut taken = 0;
        if let Some((text, marks)) = following {
            taken = text.len() - text.trim_start_matches(['.', ',', ';', ':', '!', '?', '…']).len();
            let look = self.words_look(under, marks);
            ready.words(&text[..taken], &look, here.source + 1);
        }
        for node in &made[note..] {
            if node["t"] == "Note" {
                let blocks: Vec<Value> = node["c"].as_array().into_iter().flatten().map(|b| b["c"].clone()).collect();
                let mut list = Vec::new();
                for block in blocks {
                    if !list.is_empty() {
                        list.push(json!({"t": "Space"}));
                    }
                    list.extend(block.as_array().cloned().unwrap_or_default());
                }
                self.note(ready, under, Contents::Made(&list), None, here);
            } else {
                self.printed(ready, under, std::slice::from_ref(node), marks, here);
            }
        }
        taken
    }

    /// Puts in what Pandoc made, all of it from one place, with the marks it says.
    pub(super) fn printed(
        &mut self,
        ready: &mut Ready,
        under: &Under,
        list: &[Value],
        marks: &BTreeMap<String, Value>,
        here: &mut Here,
    ) {
        let plain = |reader: &mut Self, ready: &mut Ready, text: &str, here: &mut Here| {
            let look = reader.words_look(under, marks);
            reader.made(ready, text, &look, here);
        };
        for node in list {
            let c = &node["c"];
            let kind = node["t"].as_str().unwrap_or_default();
            let with = match kind {
                "Emph" => Some("em"),
                "Strong" => Some("strong"),
                "SmallCaps" => Some("smallcaps"),
                "Superscript" => Some("sup"),
                "Subscript" => Some("sub"),
                "Strikeout" => Some("strike"),
                "Underline" => Some("underline"),
                _ => None,
            };
            if let Some(with) = with {
                let mut marks = marks.clone();
                // A title within a title stands upright.
                if marks.remove(with).is_none() || with != "em" {
                    marks.insert(with.to_owned(), true.into());
                }
                self.printed(ready, under, array(c), &marks, here);
                continue;
            }
            match kind {
                "Str" => plain(self, ready, c.as_str().unwrap_or_default(), here),
                "Space" | "SoftBreak" | "LineBreak" if !here.fresh => plain(self, ready, " ", here),
                "Code" | "Math" | "RawInline" => plain(self, ready, c[1].as_str().unwrap_or_default(), here),
                "Span" | "Cite" => self.printed(ready, under, array(&c[1]), marks, here),
                "Link" => {
                    let begin = ready.text.len();
                    self.printed(ready, under, array(&c[1]), marks, here);
                    let to = match c[2][0].as_str().unwrap_or_default() {
                        to if to.starts_with("#ref-") => {
                            self.listed.map(|list| To::Work(list, to.trim_start_matches("#ref-").into()))
                        }
                        to if to.is_empty() || to.starts_with('#') || !safe_href(to) => None,
                        to => Some(To::Address(to.to_owned())),
                    };
                    if let Some(to) = to {
                        leads(ready, begin, to);
                    }
                }
                "Quoted" => {
                    let (open, close) =
                        if c[0]["t"] == "SingleQuote" { ("‘", "’") } else { kinds::quotes(self.language) };
                    plain(self, ready, open, here);
                    self.printed(ready, under, array(&c[1]), marks, here);
                    plain(self, ready, close, here);
                }
                _ => {}
            }
        }
    }
}

/// About so many letters go on a page, at the least.
const ON_A_PAGE: usize = 1_500;

/// As many noughts as the number of a page of a document is likely to have
/// figures: told by how long it is and where its numbers begin, and not by its
/// pages, of which nothing is known yet.
fn noughts(row: &[Stretch], within: &Within, own: &[OwnKind], design: &Design) -> &'static str {
    let mut letters = 0;
    for (n, stretch) in row.iter().enumerate() {
        walk_printed(stretch.blocks, within.kinds_in(n).unwrap_or(own), &mut |_| {}, &mut |line| {
            let of = |i: &Inline| if let Inline::Text { text, .. } = i { text.len() } else { 0 };
            letters += line.iter().map(of).sum::<usize>();
        });
    }
    let begins = design.numbering.values().filter_map(|of| of.from).max().unwrap_or(1) as usize;
    // Somewhat before there is another figure, since pages may hold less.
    match begins + letters / ON_A_PAGE * 5 / 4 {
        ..100 => "00",
        100..1000 => "000",
        _ => "0000",
    }
}

/// A thing with the paragraphs that go along with it, so many of them before it. A formula that could not be read is a
/// paragraph itself, with which nothing goes along: they stand about it by themselves.
fn with_kept(thing: Item, mut kept: Vec<Item>, kept_before: usize) -> Vec<Item> {
    if matches!(thing.what, What::Text(_)) {
        kept.insert(kept_before, thing);
        return kept;
    }
    vec![Item { kept, kept_before, ..thing }]
}

/// Puts in the sign of a paragraph, or what stands in its stead where that waits for the pages.
fn put_sign(ready: &mut Ready, words: &str, waits: Option<Late>, look: &Arc<Look>) {
    match waits {
        Some(late) => ready.field(words, late, look, 0, Came::Nothing),
        None => ready.given(words, look, 0),
    }
}

/// Has the sign before a note lead somewhere: the small sign that it begins with, or all of one that stands apart.
fn leads_back(text: &mut Text, to: To) {
    let is_apart = text.sign.is_some();
    let ready = Arc::make_mut(text.sign.as_mut().unwrap_or(&mut text.ready));
    let upto = if is_apart { ready.text.len() } else { ready.signs.first().map_or(0, |sign| sign.range.end) };
    ready.links.insert(0, (0..upto, to));
}

/// The style of the words a paragraph begins with, where they have a look of their own.
pub(super) const LEAD: &str = "lead";
/// The marks of words that have a look, each laid over those before it.
pub(super) const MARKS: [&str; 10] =
    [LEAD, "link", "code", "smallcaps", "underline", "strike", "sup", "sub", "strong", "em"];

/// All that was said by hand of the letter at a place, of some words of which something was.
fn by_hand<'a>(words: &[(u32, u32, &'a Said)], at: u32) -> Vec<&'a Said> {
    words.iter().filter(|words| words.0 <= at && at < words.1).map(|words| words.2).collect()
}

/// How much of a text is of the words a paragraph begins with, of which so many are left.
fn lead(ready: &Ready, text: &str, left: &mut u32) -> usize {
    if *left == 0 {
        return 0;
    }
    let mut within = ready.text.chars().next_back().is_some_and(|c| !c.is_whitespace());
    for (at, c) in text.char_indices() {
        if !c.is_whitespace() {
            within = true;
        } else if within {
            within = false;
            *left -= 1;
            if *left == 0 {
                return at;
            }
        }
    }
    text.len()
}

/// What a note holds.
enum Contents<'a> {
    Written(&'a [Inline]),
    /// What Pandoc made of a citation.
    Made(&'a [Value]),
}

/// The kinds of paragraph in a text that have a line which begins where the one before it ended, with where the last line
/// of each ended: none has yet.
fn gone_on_from(list: &[Block], own: &[OwnKind]) -> HashMap<String, f64> {
    let goes_on = |content: &[Inline]| content.iter().any(|i| matches!(i, Inline::LineMark { continues: true, .. }));
    let kinds = list.iter().filter_map(|block| match block {
        Block::Paragraph { name, content, .. } if goes_on(content) => Some((kinds::here(name, own).to_owned(), 0.0)),
        _ => None,
    });
    kinds.collect()
}

fn array(v: &Value) -> &[Value] {
    v.as_array().map_or(&[], Vec::as_slice)
}

/// Without the spaces at its end.
fn trimmed(list: &[Value]) -> &[Value] {
    let end = list.iter().rposition(|v| !matches!(v["t"].as_str(), Some("Space" | "SoftBreak"))).map_or(0, |n| n + 1);
    &list[..end]
}

fn utf16(text: &str) -> u32 {
    text.chars().map(|c| c.len_utf16() as u32).sum()
}

fn mark(name: &str) -> BTreeMap<String, Value> {
    BTreeMap::from([(name.to_owned(), true.into())])
}

/// The kind of some words, where they have one: of a kind that the document does not have they are as the words about them.
fn kind_of<'m>(marks: &'m BTreeMap<String, Value>, own: &[OwnKind]) -> Option<&'m str> {
    let name = marks.get("kind")?.get("name")?.as_str()?.trim();
    kinds::is_there(name, own).then_some(name)
}

/// The id by which words elsewhere point to some words, where these are made a target.
fn target_of(marks: &BTreeMap<String, Value>) -> Option<&str> {
    marks.get("target")?.get("id")?.as_str().filter(|id| !id.is_empty())
}

/// Keeps where words that are made a target begin: where the first of them do, though some of them have another look.
/// They stand where they were written, and not in a list that the program makes of the same words.
pub(super) fn stands_at(ready: &mut Ready, begin: usize, marks: &BTreeMap<String, Value>, here: &Here) {
    let Some(id) = target_of(marks).filter(|_| begin < ready.text.len() && !here.made) else { return };
    let to = To::Thing(id.into());
    if !ready.stands.iter().any(|(of, _)| *of == to) {
        ready.stands.push((to, begin));
    }
}

/// Whether the content of a paragraph has any words, or things that stand among words; not known where it has nothing but
/// fields, which may come to nothing.
fn has_words(content: &[Inline]) -> Option<bool> {
    let is_word = |inline: &Inline| match inline {
        Inline::Text { text, .. } => !text.trim().is_empty(),
        Inline::Field { .. } | Inline::Break | Inline::LineMark { .. } | Inline::Place { .. } => false,
        _ => true,
    };
    let has_field = || content.iter().any(|inline| matches!(inline, Inline::Field { .. }));
    if content.iter().any(is_word) { Some(true) } else { (!has_field()).then_some(false) }
}

/// No line ends between a number that stands in the text and the first letter of the word after it, nor within the number.
fn kept_with_words(ready: &mut Ready) {
    for number in &ready.numbers {
        let after = &ready.text[number.range.end..];
        let line = &after[..after.find('\n').unwrap_or(after.len())];
        let word = line.char_indices().find(|(_, c)| !c.is_whitespace());
        let end = word.map_or(number.range.end, |(at, c)| number.range.end + at + c.len_utf8());
        ready.places.whole.push(number.range.start..end);
    }
}

/// The targets in a line and in the notes in it, each with the way to its paragraph and the letter it begins with.
fn places_in<'a>(line: &'a [Inline], steps: &[Step], show: &mut dyn FnMut(&'a str, &[Step], u32)) {
    let mut at = 0;
    for inline in line {
        let mut own = Vec::new();
        targets_in(std::slice::from_ref(inline), &mut own);
        match inline {
            Inline::Text { text, .. } => {
                own.into_iter().for_each(|id| show(id, steps, at));
                at += utf16(text);
                continue;
            }
            Inline::Footnote { content, .. } => {
                let within: Vec<Step> = steps.iter().copied().chain([Step::Note(at)]).collect();
                places_in(content, &within, show);
            }
            _ => own.into_iter().for_each(|id| show(id, steps, at)),
        }
        at += 1;
    }
}

/// The targets among the words of a line, a field, a citation and the like among them, and of the notes in it.
fn targets_in<'a>(line: &'a [Inline], out: &mut Vec<&'a str>) {
    for inline in line {
        match inline {
            Inline::Text { marks, .. }
            | Inline::Field { marks, .. }
            | Inline::CrossRef { marks, .. }
            | Inline::Citation { marks, .. }
            | Inline::Math { marks, .. }
            | Inline::Place { marks, .. } => out.extend(target_of(marks)),
            Inline::Footnote { content, .. } => targets_in(content, out),
            _ => {}
        }
    }
}

/// The words from a place on lead somewhere, but for those that do already:
/// an address in what a citation says leads there, and the rest to the work.
fn leads(ready: &mut Ready, begin: usize, to: To) {
    let within = ready.links.iter().filter(|link| link.0.start >= begin).map(|link| link.0.clone());
    let mut from = begin;
    let mut new = Vec::new();
    for taken in within.chain(std::iter::once(ready.text.len()..ready.text.len())) {
        if from < taken.start {
            new.push((from..taken.start, to.clone()));
        }
        from = taken.end;
    }
    ready.links.extend(new);
    ready.links.sort_by_key(|link| link.0.start);
}

fn link(ready: &mut Ready, begin: usize, marks: &BTreeMap<String, Value>) {
    let to = marks.get("link").and_then(|v| v.get("href")).and_then(Value::as_str).map(str::trim).unwrap_or_default();
    let range = begin..ready.text.len();
    if to.is_empty() || range.is_empty() || !safe_href(to) {
        return;
    }
    match ready.links.last_mut() {
        Some((last, To::Address(href))) if last.end == begin && href == to => last.end = range.end,
        _ => ready.links.push((range, To::Address(to.to_owned()))),
    }
}

/// Words said at a break between boxes (`breakUnder`, `breakOver`), filled in: `{style}` with the words of the
/// nearest paragraph before of that style, and `@word` with that word in the language of the document. What
/// follows such words in what is said is not said again where they end with it: a name that is followed by
/// *(CONT'D)* already.
fn filled(said: &str, before: &[Item], language: Option<&str>) -> String {
    let named = |name: &str| {
        let text = before.iter().rev().find_map(|item| match &item.what {
            What::Text(text) if item.style == name || item.kind == name => Some(text),
            _ => None,
        });
        text.map(|text| text.ready.text.trim().to_owned()).unwrap_or_default()
    };
    // The same, whatever the case and the form of its apostrophes.
    let alike = |words: &str| words.replace(['’', '‘', 'ʼ'], "'").to_uppercase();
    let mut out = String::new();
    let mut rest = said;
    let mut last = String::new();
    while !rest.is_empty() {
        let field = rest.find('{').and_then(|open| Some((open, open + rest[open..].find('}')?)));
        let (words, name) = match field {
            Some((open, close)) => (&rest[..open], Some(&rest[open + 1..close])),
            None => (rest, None),
        };
        let words = Sign::words(words, language);
        let said_again = !last.is_empty() && !words.trim().is_empty() && alike(&last).ends_with(&alike(words.trim()));
        if !said_again {
            out.push_str(&words);
        }
        let Some((_, close)) = field else { break };
        last = named(name.unwrap_or_default());
        out.push_str(&last);
        rest = &rest[close + 1..];
    }
    out.trim().to_owned()
}
