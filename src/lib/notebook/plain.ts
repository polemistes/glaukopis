/**
 * A text as it goes out of where it was collected: its blocks as they are,
 * the words taken in from elsewhere without their mark (`taken`,
 * `model/pieces.ts`), and what has an id of its own (a figure, a table, a
 * formula) with none, so that it is given one where it is put. Nothing is
 * made a quotation, and nothing is cited.
 */

import type { Block, Inline, InlineText } from '$lib/api/text';
import { passageOf } from './model/pieces';

function withoutTaken(marks: InlineText['marks']): InlineText['marks'] {
  const out = { ...marks };
  delete out.taken;
  return out;
}

/** Inline content with the mark `taken` gone, in a note as in the line. */
function plainInlines(list: Inline[]): Inline[] {
  return list.map((i): Inline => {
    if (i.kind === 'footnote') return { ...i, content: plainInlines(i.content) };
    // A count put in twice is two counts, and nothing points to either yet.
    if (i.kind === 'field') return { ...i, id: undefined };
    if (i.kind !== 'text' || !passageOf(i.marks)) return i;
    return { ...i, marks: withoutTaken(i.marks) };
  });
}

function plain1(b: Block): Block {
  switch (b.kind) {
    case 'paragraph':
      return { ...b, content: plainInlines(b.content) };
    case 'figure':
      // A figure put in twice is two figures: each is given an id of its own.
      return { ...b, id: '', caption: plainInlines(b.caption) };
    case 'table':
      return {
        ...b,
        id: '',
        caption: plainInlines(b.caption),
        rows: b.rows.map((row) =>
          row.map((cell) => ({ ...cell, content: plainBlocks(cell.content) })),
        ),
      };
    case 'equation':
      return { ...b, id: '' };
    case 'parallel':
      return { ...b, left: plainBlocks(b.left), right: plainBlocks(b.right) };
    case 'row':
      return { ...b, items: plainBlocks(b.items) };
    default:
      return b;
  }
}

/** The blocks as plain text: as they are, without the mark `taken` and without an id of their own. */
export function plainBlocks(blocks: Block[]): Block[] {
  return blocks.map(plain1);
}
