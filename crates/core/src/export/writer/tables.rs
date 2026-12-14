//! The tables of a document for Writer: where each stands, and the lines and
//! the grounds of its cells, which Writer has for each cell by itself.

use std::collections::HashMap;
use std::fmt::Write as _;

use roxmltree::Node;

use super::styles::pt;
use crate::export::form::{Ruled, Stand};

/// Where a table stands, as the converter said it.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Standing {
    pub stand: Stand,
    /// It is in something that has its room: a frame, or beside others.
    pub within: bool,
}

/// The style of a table: where it stands, how wide it is, and what else is said of it.
pub fn table(name: &str, master: &str, properties: &str, stand: Stand, wide: Option<&str>) -> String {
    let align = match stand {
        Stand::Left => "left",
        Stand::Center => "center",
        Stand::Right => "right",
    };
    let wide = wide.map(|wide| format!(" style:rel-width=\"{wide}\"")).unwrap_or_default();
    format!(
        "<style:style style:name=\"{name}\" style:family=\"table\"{master}><style:table-properties \
         table:align=\"{align}\"{wide} table:border-model=\"collapsing\"{properties}/></style:style>"
    )
}

/// The table without lines that holds what stands beside each other, with what else is said of it.
pub fn row(name: &str, master: &str, properties: &str) -> String {
    format!(
        "<style:style style:name=\"{name}\" style:family=\"table\"{master}><style:table-properties \
         style:rel-width=\"100%\" table:align=\"center\" style:may-break-between-rows=\"false\"{properties}/></style:style>"
    )
}

/// The styles of its columns and its rows.
pub fn rows() -> String {
    "<style:style style:name=\"GkRowColumn\" style:family=\"table-column\"><style:table-column-properties \
         style:rel-column-width=\"1*\"/></style:style>\
         <style:style style:name=\"GkRowRow\" style:family=\"table-row\"><style:table-row-properties \
         fo:keep-together=\"always\"/></style:style>"
        .to_owned()
}

/// The styles of cells, each with a name by what it says.
#[derive(Debug, Default)]
pub struct Cells {
    known: HashMap<String, usize>,
    tables: usize,
}

fn is(node: &Node, name: &str) -> bool {
    node.is_element() && node.tag_name().name() == name
}

impl Cells {
    /// The name of the style of one more table.
    pub fn next_name(&mut self) -> String {
        self.tables += 1;
        format!("GkTable{}", self.tables)
    }

    /// The style of a cell in a row of things that stand beside each other: so many, and which of them it is.
    /// The room between them is shared so that all are as wide. `over` is that over it, which the paragraphs in
    /// the cell above it cannot give.
    pub fn beside(&mut self, nth: usize, of: usize, foot: &str, over: f64) -> String {
        const GAP: f64 = 14.0;
        let part = |n: usize| pt(GAP * n as f64 / of.max(1) as f64);
        self.named(format!(
            " style:vertical-align=\"{foot}\" fo:padding-top=\"{}\" fo:padding-bottom=\"0pt\" \
             fo:padding-left=\"{}\" fo:padding-right=\"{}\" fo:border=\"none\"",
            pt(over),
            part(nth),
            part(of.saturating_sub(nth + 1))
        ))
    }

    fn named(&mut self, said: String) -> String {
        let next = self.known.len() + 1;
        format!("GkCell{}", *self.known.entry(said).or_insert(next))
    }

    /// The style of every cell of a table: where its name is written, and what it is. Of a table that is not
    /// one of the writer's, but holds texts beside each other, the cells have no lines, and the room between
    /// the texts.
    pub fn of(&mut self, table: &Node, ruled: Option<&Ruled>) -> Vec<((usize, usize), String)> {
        let heads = table.children().filter(|n| is(n, "table-header-rows")).flat_map(|n| n.children());
        let heads: Vec<Node> = heads.filter(|n| is(n, "table-row")).collect();
        let body = table.children().filter(|n| is(n, "table-row"));
        let rows: Vec<Node> = heads.iter().copied().chain(body).collect();
        let span = |cell: &Node, what: &str| {
            let said = cell.attributes().find(|a| a.name() == what).and_then(|a| a.value().parse::<usize>().ok());
            said.unwrap_or(1).max(1)
        };
        let columns = rows.iter().map(|row| row.children().filter(|n| is_cell(n)).count()).max().unwrap_or(0);
        let mut out = Vec::new();
        for (r, row) in rows.iter().enumerate() {
            for (c, cell) in row.children().filter(|n| is_cell(n)).enumerate() {
                let Some(at) = cell.attributes().find(|a| a.name() == "style-name").map(|a| a.range_value()) else {
                    continue;
                };
                if !is(&cell, "table-cell") {
                    continue;
                }
                let last = r + span(&cell, "number-rows-spanned") - 1;
                let right = c + span(&cell, "number-columns-spanned") - 1;
                let place = Place {
                    first: r == 0,
                    head: r < heads.len(),
                    under_head: last + 1 == heads.len() && last + 1 < rows.len(),
                    last: last + 1 >= rows.len(),
                    other: r >= heads.len() && (r - heads.len()) % 2 == 1,
                    left: c == 0,
                    right: right + 1 >= columns,
                };
                let said = ruled.map_or_else(|| beside(&place), |ruled| cell_of(ruled, &place));
                out.push(((at.start, at.end), self.named(said)));
            }
        }
        out
    }

    pub fn styles(&self) -> String {
        let mut all: Vec<_> = self.known.iter().collect();
        all.sort_by_key(|(_, n)| **n);
        let one = |(said, n): (&String, &usize)| {
            format!(
                "<style:style style:name=\"GkCell{n}\" style:family=\"table-cell\"><style:table-cell-properties{said}/>\
                 </style:style>"
            )
        };
        all.into_iter().map(one).collect()
    }
}

/// A cell, or the place of one that another goes over.
fn is_cell(node: &Node) -> bool {
    is(node, "table-cell") || is(node, "covered-table-cell")
}

/// Where a cell is in its table.
struct Place {
    first: bool,
    head: bool,
    /// Its foot is that of the head of the table.
    under_head: bool,
    last: bool,
    /// Of the rows under the head, it is in the second, the fourth and so on.
    other: bool,
    left: bool,
    right: bool,
}

/// Each line is said once, of the cell over it or at its left; those at the edges of the table of the cells there.
fn cell_of(r: &Ruled, at: &Place) -> String {
    let line = |is: bool, width: f64| {
        if is { format!("{} solid {}", pt(width), r.line_colour) } else { "none".to_owned() }
    };
    let under = if at.last {
        line(r.foot, r.outer_width)
    } else if at.under_head {
        line(r.head, r.line_width)
    } else {
        line(r.rows, r.line_width)
    };
    let closed = r.sides || r.head_ground.is_some() || r.other_ground.is_some();
    // At the sides of a table without lines there its text begins where that around it does.
    let side = |edge: bool| if edge && !closed { 0.0 } else { r.cell_sides };
    let mut s = format!(
        " fo:padding-top=\"{0}\" fo:padding-bottom=\"{0}\" fo:padding-left=\"{1}\" fo:padding-right=\"{2}\" \
         fo:border-top=\"{3}\" fo:border-bottom=\"{under}\" fo:border-left=\"{4}\" fo:border-right=\"{5}\"",
        pt(r.cell_room),
        pt(side(at.left)),
        pt(side(at.right)),
        line(r.top && at.first, r.outer_width),
        line(r.sides && at.left, r.outer_width),
        if at.right { line(r.sides, r.outer_width) } else { line(r.columns, r.line_width) },
    );
    let ground = if at.head { r.head_ground.as_ref() } else { r.other_ground.as_ref().filter(|_| at.other) };
    if let Some(ground) = ground {
        let _ = write!(s, " fo:background-color=\"{ground}\"");
    }
    s
}

fn beside(at: &Place) -> String {
    let (left, right) = (if at.left { 0.0 } else { 7.0 }, if at.right { 0.0 } else { 7.0 });
    format!(
        " fo:padding-top=\"0pt\" fo:padding-bottom=\"0pt\" fo:padding-left=\"{}\" fo:padding-right=\"{}\" fo:border=\"none\"",
        pt(left),
        pt(right)
    )
}
