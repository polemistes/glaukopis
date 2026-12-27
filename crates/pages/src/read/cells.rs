//! How a table is ruled, and what is said of a column, a row or a cell of it, among what is said of
//! the table: `column-3:ground`, `row-2:weight`, `cell-2-3:align`, all counted
//! from 1, a cell by its row and its number there. One is laid over another
//! in that order.
//!
//! After the colon stands any setting of a text, which then is that of the
//! text in those cells; but a ground, a border and the room within them are
//! of the cell as a whole. Besides there are what only cells have
//! ([`Celled`]): how wide a column is (`columnWidth`, since `width` is that of
//! the letters), how high a row is at the least, where
//! what is in a cell stands, and the sign that its figures are lined up by.
//!
//! What is said of a column is said of the cells that stand in it alone, and
//! what is said of a row of those that are written in it.

use std::collections::BTreeMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::ops::Range;
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::design::Design;
use super::settings::{Align, Look, SIDES, Said, asked, more, read, scale_of};

/// The style of tables, as `figure` is that of pictures.
pub const TABLE: &str = "table";
/// No column is made narrower.
pub(crate) const NARROW: f64 = 6.0;

/// How a table looks, beside what is said of how it stands and of the text
/// in its cells. Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Ruled {
    /// Which lines it has: `top head foot rows columns sides`.
    pub lines: String,
    pub line_width: f64,
    /// Those at its top and its foot.
    pub outer_width: f64,
    pub line_colour: String,
    /// The room within a cell: over what is in it and under that, and at its sides.
    pub cell_room: f64,
    pub cell_sides: f64,
    /// Where what is in a cell stands that is higher than it needs: at its top, in the middle or at its foot.
    pub cell_stands: Align,
    /// What is behind the rows at its head, and behind every other of the rest.
    pub head_ground: Option<String>,
    pub other_ground: Option<String>,
    /// The rows at its head stand again over what goes on in another box.
    pub head_again: bool,
    /// It is as wide as there is room for, though it needs less.
    pub stretch: bool,
    /// How wide columns are of which that is said, by their numbers from 1;
    /// and how much wider than they would be.
    #[serde(skip)]
    pub columns: Vec<(usize, f64)>,
    #[serde(skip)]
    pub wider: Vec<(usize, f64)>,
    /// And how high rows are at the least, and how much higher than they would be.
    #[serde(skip)]
    pub rows: Vec<(usize, f64)>,
    #[serde(skip)]
    pub higher: Vec<(usize, f64)>,
}

impl Default for Ruled {
    fn default() -> Self {
        Ruled {
            lines: "top head foot".into(),
            line_width: 0.5,
            outer_width: 0.5,
            line_colour: "#000000".into(),
            cell_room: 3.0,
            cell_sides: 6.0,
            cell_stands: Align::Start,
            head_ground: None,
            other_ground: None,
            head_again: true,
            stretch: false,
            columns: Vec::new(),
            wider: Vec::new(),
            rows: Vec::new(),
            higher: Vec::new(),
        }
    }
}

impl Ruled {
    pub fn read(said: &Said, parts: &Parts) -> Ruled {
        let mut out: Ruled = read(said);
        let of = |value: &serde_json::Value| (value.as_f64(), asked(value));
        for (at, value) in parts.each("columnWidth") {
            match (at, of(value)) {
                (At::Column(n), (Some(width), _)) => out.columns.push((n + 1, width.max(NARROW))),
                (At::Column(n), (_, Some(by))) => out.wider.push((n + 1, by)),
                _ => {}
            }
        }
        for (at, value) in parts.each("height") {
            match (at, of(value)) {
                (At::Row(n), (Some(height), _)) => out.rows.push((n, height.max(0.0))),
                (At::Row(n), (_, Some(by))) => out.higher.push((n, by)),
                _ => {}
            }
        }
        out
    }

    /// The same with the colours of a design in it.
    pub(super) fn of(design: &Design, said: &Said, parts: &Parts) -> Ruled {
        let mut ruled = Ruled::read(said, parts);
        design.name_colour(&mut ruled.line_colour);
        for ground in [&mut ruled.head_ground, &mut ruled.other_ground] {
            design.name_ground(ground);
        }
        ruled
    }

    /// Whether it has a line, by its name: `top`, `head`, `foot`, `rows`, `columns`, `sides`.
    pub fn has(&self, line: &str) -> bool {
        self.lines.split_whitespace().any(|l| l == line)
    }

    /// What is seen of all of it, for a key.
    pub fn told(&self) -> String {
        let Ruled { columns, wider, rows, higher, .. } = self;
        format!("{} {columns:?} {wider:?} {rows:?} {higher:?}", serde_json::to_string(self).unwrap_or_default())
    }
}

impl Design {
    /// How a table is ruled of which this is said, but for what is said of single columns and rows.
    pub fn ruled(&self, said: &Said) -> Ruled {
        Ruled::of(self, said, &Parts::default())
    }
}

/// What only cells have. Lengths in points.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Celled {
    /// How wide a column is; said of a column alone.
    pub column_width: Option<f64>,
    /// How high a row is at the least; said of a row alone.
    pub height: Option<f64>,
    /// Where what is in it stands that is higher than it needs: at its top, in the middle or at its foot.
    pub stands: Align,
    /// The sign that figures are lined up by, `.` or `,`, with those of the
    /// cells over and under it that have one too.
    pub point: String,
}

/// The settings of [`Look`] that are of a cell as a whole, and not of the text in it.
pub(crate) const WHOLE: [&str; 19] = [
    "ground",
    "border",
    "borderWidth",
    "borderSides",
    "borderDash",
    "borderTop",
    "borderBottom",
    "borderStart",
    "borderEnd",
    "borderWidthTop",
    "borderWidthBottom",
    "borderWidthStart",
    "borderWidthEnd",
    "corners",
    "inset",
    "insetTop",
    "insetBottom",
    "insetStart",
    "insetEnd",
];
/// And those of [`Celled`].
const OWN: [&str; 4] = ["columnWidth", "height", "stands", "point"];

/// Whether a setting is of a cell, and not of the text in it.
pub fn is_of_cell(name: &str) -> bool {
    of_cell().any(|of| of == name)
}

/// The names of all settings that are.
pub fn of_cell() -> impl Iterator<Item = &'static str> {
    WHOLE.into_iter().chain(OWN)
}

/// What something is said of, counted from nought.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum At {
    Column(usize),
    Row(usize),
    /// The row, and the number there.
    Cell(usize, usize),
}

impl At {
    /// What stands before the colon.
    fn read(name: &str) -> Option<At> {
        let number = |n: &str| n.parse::<usize>().ok()?.checked_sub(1);
        if let Some(n) = name.strip_prefix("column-") {
            return Some(At::Column(number(n)?));
        }
        if let Some(n) = name.strip_prefix("row-") {
            return Some(At::Row(number(n)?));
        }
        let (row, nth) = name.strip_prefix("cell-")?.split_once('-')?;
        Some(At::Cell(number(row)?, number(nth)?))
    }

    /// The same as it is written.
    pub fn name(&self) -> String {
        match self {
            At::Column(n) => format!("column-{}", n + 1),
            At::Row(n) => format!("row-{}", n + 1),
            At::Cell(row, nth) => format!("cell-{}-{}", row + 1, nth + 1),
        }
    }
}

/// Where a cell stands: the rows and the columns it goes over.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Spread {
    pub rows: Range<usize>,
    pub columns: Range<usize>,
}

/// Where the cells of some rows stand, each given by how many columns and rows it goes over.
pub fn spread(rows: &[Vec<(usize, usize)>]) -> Vec<Vec<Spread>> {
    // Down to which row each column is taken by a cell over it.
    let mut taken: Vec<usize> = Vec::new();
    let mut out = Vec::with_capacity(rows.len());
    for (r, row) in rows.iter().enumerate() {
        let mut column = 0;
        let mut of_row = Vec::with_capacity(row.len());
        for &(wide, high) in row {
            while taken.get(column).is_some_and(|until| *until > r) {
                column += 1;
            }
            let columns = column..column + wide.max(1);
            let rows = r..(r + high.max(1)).min(rows.len());
            if taken.len() < columns.end {
                taken.resize(columns.end, 0);
            }
            taken[columns.clone()].fill(rows.end);
            column = columns.end;
            of_row.push(Spread { rows, columns });
        }
        out.push(of_row);
    }
    out
}

/// What is said of the columns, the rows and the cells of a table.
#[derive(Debug, Clone, Default)]
pub struct Parts(BTreeMap<At, Said>);

impl Parts {
    pub fn read(said: &Said) -> Parts {
        let mut out = Parts::default();
        for (name, value) in said {
            let Some((at, name)) = name.split_once(':') else { continue };
            if let Some(at) = At::read(at) {
                out.0.entry(at).or_default().insert(name.to_owned(), value.clone());
            }
        }
        out
    }

    pub fn is_empty(&self) -> bool {
        self.0.is_empty()
    }

    /// What is said of each column or each row by a name.
    pub fn each<'a>(&'a self, name: &'a str) -> impl Iterator<Item = (At, &'a Value)> {
        self.0.iter().filter_map(move |(at, said)| Some((*at, said.get(name)?)))
    }

    /// The parts that a cell is of, the widest first: its column, where it stands in one alone, its row and itself.
    pub fn over(at: &Spread, nth: usize) -> Vec<At> {
        let column = (at.columns.len() == 1).then_some(At::Column(at.columns.start));
        column.into_iter().chain([At::Row(at.rows.start), At::Cell(at.rows.start, nth)]).collect()
    }

    /// All that is said of a cell, the nearest over the rest.
    pub fn of(&self, at: &Spread, nth: usize) -> Said {
        let mut out = Said::new();
        for at in Self::over(at, nth) {
            let Some(said) = self.0.get(&at) else { continue };
            // How wide a column is and how high a row is no other than that.
            let is_its = |name: &str| match name {
                "columnWidth" => matches!(at, At::Column(_)),
                "height" => matches!(at, At::Row(_)),
                _ => true,
            };
            let said = said.iter().filter(|(name, _)| is_its(name)).map(|(n, v)| (n.clone(), v.clone())).collect();
            lay(&mut out, &said);
        }
        out
    }

    /// Which of the parts that a cell is of says something by a name, the nearest.
    pub fn says(&self, at: &Spread, nth: usize, name: &str) -> Option<At> {
        Self::over(at, nth).into_iter().rev().find(|at| self.0.get(at).is_some_and(|said| said.contains_key(name)))
    }
}

/// Lays what is said nearer over what is said further out, where what both are
/// laid on is not known yet: so what is asked to be more stays asked, and a
/// null stays what lets go.
pub fn lay(under: &mut Said, said: &Said) {
    for (name, value) in said {
        let value = match asked(value) {
            Some(by) => more(under.get(name), by),
            None => value.clone(),
        };
        if let Some(scale) = scale_of(name).filter(|_| value.is_number()) {
            under.remove(scale);
        }
        under.insert(name.clone(), value);
    }
}

/// How far in what is in a cell begins at a side, where that is said: so far, and so much more than that or the usual.
type Inset = (Option<f64>, f64);

/// What is said of a cell as a whole, and all that is said of it.
#[derive(Debug, Clone, Default)]
pub struct Own {
    pub said: Said,
    pub celled: Celled,
    stands: bool,
    /// The room in it at its top, its foot, its start and its end.
    room: [Inset; 4],
    /// All of how it looks as a whole.
    pub look: Look,
    /// Tells it from any that is another.
    pub key: u64,
    /// How its ground looks, and how the lines about it do.
    pub ground: Option<Arc<Look>>,
    pub border: Option<Arc<Look>>,
}

impl Own {
    pub fn read(said: Said, design: &Design) -> Own {
        let of_cell: Said = said.iter().filter(|(n, _)| is_of_cell(n)).map(|(n, v)| (n.clone(), v.clone())).collect();
        let look = design.look(&of_cell);
        let all = |name: &str| (said.get(name).and_then(Value::as_f64), said.get(name).and_then(asked).unwrap_or(0.0));
        let inset = all("inset");
        let room = ["insetTop", "insetBottom", "insetStart", "insetEnd"].map(|side| {
            let own = all(side);
            (own.0.or(inset.0), own.1 + if own.0.is_some() { 0.0 } else { inset.1 })
        });
        let ground = look.ground.is_some().then(|| Arc::new(Look { border: None, ..look.clone() }));
        let border = look.border.is_some().then(|| Arc::new(Look { ground: None, ..look.clone() }));
        let mut h = DefaultHasher::new();
        (Value::from(said.clone()).to_string(), look.key()).hash(&mut h);
        let (stands, celled, key) = (said.contains_key("stands"), read(&of_cell), h.finish());
        Own { said, celled, stands, room, look, key, ground, border }
    }

    /// Where what is in it stands, where that is said.
    pub fn stands(&self) -> Option<Align> {
        self.stands.then_some(self.celled.stands)
    }

    /// It has a ground or a line of its own.
    pub fn is_seen(&self) -> bool {
        self.ground.is_some() || self.border.is_some()
    }

    /// It has one at a side, that what is in it is to keep from.
    pub fn is_closed(&self, side: &str) -> bool {
        let nth = SIDES.iter().position(|one| *one == side);
        self.ground.is_some() || self.border.as_ref().zip(nth).is_some_and(|(look, nth)| look.edges()[nth].is_some())
    }

    pub fn point(&self) -> Option<char> {
        self.celled.point.trim().chars().next().filter(|c| !c.is_alphanumeric())
    }

    /// The room in it at its four sides, where there is so much of which nothing is said.
    pub fn room(&self, usual: [f64; 4]) -> [f64; 4] {
        let at = |n: usize| {
            let (fixed, more) = self.room[n];
            (fixed.unwrap_or(usual[n]) + more).max(0.0)
        };
        [at(0), at(1), at(2), at(3)]
    }
}

/// The most words that may stand with a number for it to be one that is lined up with others.
const WORDS: usize = 2;

/// Where in some words the sign of a number stands, or the number ends that
/// has none: that is put under those of other cells. Nothing in what is no
/// number but a text that has one in it.
pub fn point_in(text: &str, sign: char) -> Option<usize> {
    let words = text.split_whitespace().filter(|word| word.chars().any(char::is_alphabetic)).count();
    let first = text.find(|c: char| c.is_ascii_digit()).filter(|_| words <= WORDS)?;
    // `.5`, where nothing is written before the sign.
    if text[..first].ends_with(sign) {
        return Some(first - sign.len_utf8());
    }
    let mut letters = text[first..].char_indices().map(|(at, c)| (first + at, c)).peekable();
    let mut end = first;
    while let Some((at, c)) = letters.next() {
        let goes_on = letters.peek().is_some_and(|(_, next)| next.is_ascii_digit());
        if c == sign {
            return Some(at);
        }
        // What stands between the thousands, where more of the number comes after it.
        let between = matches!(c, '.' | ',' | '’' | '\'' | ' ' | '\u{a0}' | '\u{2009}' | '\u{202f}') && goes_on;
        if !c.is_ascii_digit() && !between {
            break;
        }
        end = at + c.len_utf8();
    }
    Some(end)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn said(v: Value) -> Said {
        v.as_object().cloned().unwrap()
    }

    #[test]
    fn what_is_said_of_a_cell_is_laid_over_what_is_said_of_its_row_and_that_over_its_column() {
        let parts = Parts::read(&said(json!({
            "column-2:weight": 700, "column-2:size": {"by": 1}, "column-2:columnWidth": 80, "row-3:size": {"by": 2},
            "row-3:weight": 500, "row-3:columnWidth": 9, "row-3:height": 40, "cell-3-2:size": 8, "cell-3-2:ground": "#ffeeee",
            "column-0:weight": 1, "columns": 3, "cell-3:weight": 2, "row-:size": 4
        })));
        let at = |row: usize, columns: Range<usize>| Spread { rows: row..row + 1, columns };
        assert_eq!(parts.of(&at(1, 1..2), 1), said(json!({"weight": 700, "size": {"by": 1.0}, "columnWidth": 80})));
        assert_eq!(parts.of(&at(2, 0..1), 0), said(json!({"weight": 500, "size": {"by": 2.0}, "height": 40})));
        assert_eq!(
            parts.of(&at(2, 1..2), 1),
            said(json!({"weight": 500, "size": 8, "columnWidth": 80, "height": 40, "ground": "#ffeeee"}))
        );
        // Asked of both, it is so much more as they ask together. One that goes over two columns is of neither.
        assert_eq!(parts.of(&at(2, 1..2), 5)["size"], json!({"by": 3.0}));
        assert_eq!(parts.of(&at(1, 1..3), 1), Said::new());
        let nearest = |name: &str| parts.says(&at(2, 1..2), 1, name).map(|at| at.name());
        assert_eq!((nearest("weight"), nearest("size")), (Some("row-3".into()), Some("cell-3-2".into())));
        assert_eq!(nearest("font"), None);
    }

    #[test]
    fn the_cells_of_a_table_stand_clear_of_those_that_go_over_them() {
        let rows = vec![vec![(1, 2), (2, 1)], vec![(1, 1), (1, 1)], vec![(1, 1), (1, 9)]];
        let at: Vec<Vec<(usize, usize)>> =
            spread(&rows).iter().map(|row| row.iter().map(|of| (of.columns.start, of.columns.end)).collect()).collect();
        assert_eq!(at, [vec![(0, 1), (1, 3)], vec![(1, 2), (2, 3)], vec![(0, 1), (1, 2)]]);
        assert_eq!(spread(&rows)[2][1].rows, 2..3);
    }

    #[test]
    fn the_sign_of_a_number_is_found_or_where_it_ends() {
        let at = |text: &str, sign: char| point_in(text, sign).map(|at| text[..at].to_owned());
        for (text, sign, before) in [
            ("12.5", '.', "12"),
            ("1,234.5", '.', "1,234"),
            ("1.234,5", ',', "1.234"),
            ("12", '.', "12"),
            ("12 345 kg", '.', "12 345"),
            ("−0.25 %", '.', "−0"),
            (".5", '.', ""),
            ("(12)", ',', "(12"),
            ("NOK 12,50", ',', "NOK 12"),
            ("ca. 3.5 m", '.', "ca. 3"),
        ] {
            assert_eq!(at(text, sign).as_deref(), Some(before), "{text}");
        }
        for none in ["", "–", "Owls", "in the year 1890 and after"] {
            assert_eq!(at(none, '.'), None, "{none}");
        }
    }
}
