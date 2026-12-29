//! The way to a text within an element.

use serde::{Deserialize, Serialize};

use super::{Block, Inline};

/// One step of the way to a text within an element. The name comes before
/// all else that is in it, so that the ways to all its texts have their order.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Step {
    /// The name of the element.
    Name,
    /// Its number, where that stands in a box by itself, apart from its name: the
    /// program's, and no letter of it the writer's.
    Number,
    /// A paragraph or another thing, by its number in the text it stands in.
    Block(u32),
    /// A cell of a table, by its row and its number there.
    Cell(u32, u32),
    /// One of two texts that stand beside each other: 0 the left, 1 the right.
    Side(u32),
    /// One of what stands in a row: the things beside each other, with the captions among them.
    Of(u32),
    /// The note that stands at a place in a paragraph.
    Note(u32),
    /// A paragraph that the program makes there, as an entry of a contents or
    /// a line of a title page, by its number among those.
    Made(u32),
    /// In no element, but in the design of a box: the line that this prints where its text goes on on another page, 0, or
    /// comes from one, 1.
    Onward(u32),
}

/// Shows every paragraph in some blocks, also those in tables, beside each other and beside images, with the way to it from
/// `steps` on.
pub fn walk_ways<'a>(blocks: &'a [Block], steps: &mut Vec<Step>, show: &mut dyn FnMut(&[Step], &'a [Inline])) {
    for (n, block) in blocks.iter().enumerate() {
        way(block, Step::Block(n as u32), steps, show);
    }
}

/// The same to change them: each paragraph with the way to it.
pub fn walk_ways_mut(blocks: &mut [Block], steps: &mut Vec<Step>, show: &mut dyn FnMut(&[Step], &mut Vec<Inline>)) {
    for (n, block) in blocks.iter_mut().enumerate() {
        way_mut(block, Step::Block(n as u32), steps, show);
    }
}

fn way_mut(block: &mut Block, step: Step, steps: &mut Vec<Step>, show: &mut dyn FnMut(&[Step], &mut Vec<Inline>)) {
    steps.push(step);
    match block {
        Block::Paragraph { content, .. } => show(steps, content),
        Block::Parallel { left, right } => {
            for (side, blocks) in [(0, left), (1, right)] {
                steps.push(Step::Side(side));
                walk_ways_mut(blocks, steps, show);
                steps.pop();
            }
        }
        Block::Row { items } => {
            for (n, item) in items.iter_mut().enumerate() {
                way_mut(item, Step::Of(n as u32), steps, show);
            }
        }
        Block::Table(table) => {
            for (row, cells) in table.rows.iter_mut().enumerate() {
                for (n, cell) in cells.iter_mut().enumerate() {
                    steps.push(Step::Cell(row as u32, n as u32));
                    walk_ways_mut(&mut cell.content, steps, show);
                    steps.pop();
                }
            }
        }
        Block::Break { .. } | Block::Equation { .. } | Block::Figure { .. } => {}
    }
    steps.pop();
}

fn way<'a>(block: &'a Block, step: Step, steps: &mut Vec<Step>, show: &mut dyn FnMut(&[Step], &'a [Inline])) {
    steps.push(step);
    match block {
        Block::Paragraph { content, .. } => show(steps, content),
        Block::Parallel { left, right } => {
            for (side, blocks) in [(0, left), (1, right)] {
                steps.push(Step::Side(side));
                walk_ways(blocks, steps, show);
                steps.pop();
            }
        }
        Block::Row { items } => {
            for (n, item) in items.iter().enumerate() {
                way(item, Step::Of(n as u32), steps, show);
            }
        }
        Block::Table(table) => {
            for (row, cells) in table.rows.iter().enumerate() {
                for (n, cell) in cells.iter().enumerate() {
                    steps.push(Step::Cell(row as u32, n as u32));
                    walk_ways(&cell.content, steps, show);
                    steps.pop();
                }
            }
        }
        Block::Break { .. } | Block::Equation { .. } | Block::Figure { .. } => {}
    }
    steps.pop();
}
