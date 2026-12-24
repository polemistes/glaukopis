/**
 * As much of a text as its numbers go by: the figures, the tables, the
 * equations and the counts in it, and what the core must know of what stands
 * about them to give them the numbers they have on the pages. So the numbers
 * of a document are asked for without its texts, and nothing asked is other
 * for a word written elsewhere than right before a count.
 *
 * Of a paragraph with a count it is what stands before the last count in it.
 * A paragraph without one is its kind alone, and only in a text that has
 * both counts and what they may be kept with: an image is called by the count
 * in its caption where nothing that parts the two stands between them.
 *
 * What any other field says is the same wherever it stands in the text of an
 * element, so each is asked for once (`asks`).
 */

import type { Block, Inline, InlineField, Says, TableCell } from '$lib/api/text';

/** What only the pages can say, and is not asked for. */
const OF_PAGES: readonly Says[] = ['page', 'pages', 'next', 'previous'];

/** What a field asks for, in a word: `title`, or with the level it is of, `name:chapter`. */
export const askOf = ({ says, of }: Pick<InlineField, 'says' | 'of'>): string =>
  of ? `${says}:${of}` : says;

/** The field that asks so. */
function fieldOf(ask: string): InlineField {
  const at = ask.indexOf(':');
  return at < 0
    ? { kind: 'field', says: ask as Says }
    : { kind: 'field', says: ask.slice(0, at) as Says, of: ask.slice(at + 1) };
}

/** Whether a field asks for something that is told of an element, without its pages. */
export const isAsked = ({ says }: InlineField): boolean =>
  says !== 'count' && !OF_PAGES.includes(says);

/** The marks and the ids of the text stay here. */
const bare = ({ says, of, written }: InlineField): InlineField => ({
  kind: 'field',
  says,
  ...(of ? { of } : {}),
  ...(written ? { written } : {}),
});

const isCount = (i: Inline): boolean => i.kind === 'field' && i.says === 'count';

/** What stands in a line before the last count in it, with that: nothing of a line without one. */
function counted(line: readonly Inline[]): Inline[] {
  const out: Inline[] = [];
  let upTo = 0;
  for (const i of line) {
    switch (i.kind) {
      case 'text':
        out.push({ kind: 'text', text: i.text, marks: {} });
        break;
      case 'break':
        out.push(i);
        break;
      case 'field':
        out.push(bare(i));
        break;
      case 'footnote': {
        const content = counted(i.content);
        if (!content.length) continue;
        out.push({ kind: 'footnote', content });
        upTo = out.length;
        break;
      }
      // A citation, a formula and the rest are nothing of what is counted.
      default:
        continue;
    }
    if (isCount(i)) upTo = out.length;
  }
  return out.slice(0, upTo);
}

/** What stands between, and keeps with nothing: a break, or two texts side by side. */
const BETWEEN: Block = { kind: 'break', what: 'page' };

/** Paragraphs without a count, each by its kind and its indent, once for all texts: so the same are the same object. */
const plain = new Map<string, Block>();

function plainParagraph(name: string, indent: number): Block {
  const key = `${indent} ${name}`;
  let known = plain.get(key);
  if (!known) plain.set(key, (known = { kind: 'paragraph', name, indent, content: [] }));
  return known;
}

/** Whether it is there only for what it stands between. */
const isBetween = (b: Block): boolean =>
  b.kind === 'break' || (b.kind === 'paragraph' && !b.content.length);

const isThing = (b: Block): boolean =>
  b.kind === 'figure' || b.kind === 'table' || b.kind === 'equation' || b.kind === 'row';

/** The outline of some blocks: one for each of them. */
export function outlineOf(blocks: readonly Block[]): Block[] {
  return blocks.map((b): Block => {
    switch (b.kind) {
      case 'paragraph': {
        const content = counted(b.content);
        if (!content.length) return plainParagraph(b.name, b.indent);
        return { kind: 'paragraph', name: b.name, indent: b.indent, content };
      }
      case 'parallel': {
        const [left, right] = [b.left, b.right].map((side) =>
          outlineOf(side).filter((one) => !isBetween(one)),
        );
        return left.length || right.length ? { kind: 'parallel', left, right } : BETWEEN;
      }
      case 'figure':
        return {
          kind: 'figure',
          id: '',
          ...(typeof b.label === 'string' ? { label: b.label } : {}),
          file: '',
          extension: '',
          name: '',
          alt: '',
          caption: counted(b.caption),
          width: 0,
        };
      case 'table': {
        // What is counted in its cells, one after another.
        const content = b.rows.flatMap((row) =>
          row.flatMap((cell) => outlineOf(cell.content).filter((one) => !isBetween(one))),
        );
        const cell: TableCell = { content, colspan: 1, rowspan: 1, header: false };
        return {
          kind: 'table',
          id: '',
          ...(typeof b.label === 'string' ? { label: b.label } : {}),
          caption: counted(b.caption),
          rows: content.length ? [[cell]] : [],
          width: 0,
        };
      }
      case 'equation':
        return {
          kind: 'equation',
          id: '',
          ...(typeof b.label === 'string' ? { label: b.label } : {}),
          tex: 'x',
        };
      case 'row':
        return { kind: 'row', items: outlineOf(b.items) };
      case 'break':
        return BETWEEN;
    }
  });
}

/** What the fields of a text ask for, but for the counts and what only the pages can say, each once. */
export const asksOf = (fields: readonly InlineField[]): string[] => [
  ...new Set(fields.filter(isAsked).map(askOf)),
];

/**
 * Between two things stand so many kinds of paragraph at the most that each of
 * them keeps with the next, as an image with its caption and its source. Where
 * there are more, one of them parts the two.
 */
const MOST_BETWEEN = 8;

/**
 * The outline of a text from those of its parts, without what is nothing to
 * its numbers: what stands between is kept only where there are both counts
 * and what they may be kept with, and there between two of these; and of
 * several that are the same after each other one, since they part or keep
 * alike.
 */
export function joinedOutline(parts: readonly { outline: Block[]; counts: boolean }[]): Block[] {
  const kept =
    parts.some((part) => part.counts) && parts.some((part) => part.outline.some(isThing));
  const out: Block[] = [];
  let between: Block[] = [];
  for (const { outline } of parts)
    for (const b of outline) {
      if (isBetween(b)) {
        if (kept && b !== between[between.length - 1]) between.push(b);
        continue;
      }
      if (out.length && between.length)
        out.push(...(between.length > MOST_BETWEEN ? [BETWEEN] : between));
      between = [];
      out.push(b);
    }
  return out;
}

/**
 * The outline as it is asked with: each figure, table, equation and count by
 * the id it is given by its place among them (`SetOff`), and what the fields
 * ask for in a paragraph of its own, each by its own.
 */
export function outlineAsked(
  outline: readonly Block[],
  asks: readonly string[],
  thing: (nth: number) => string,
  asked: (ask: string) => string,
): Block[] {
  let nth = 0;
  const line = (content: readonly Inline[]): Inline[] =>
    content.map((i): Inline => {
      if (i.kind === 'footnote') return { ...i, content: line(i.content) };
      return i.kind === 'field' && isCount(i) ? { ...i, id: thing(nth++) } : i;
    });
  // One after the other, in the order in which the facts of a text have them.
  const block = (b: Block): Block => {
    switch (b.kind) {
      case 'paragraph':
        return b.content.length ? { ...b, content: line(b.content) } : b;
      case 'parallel': {
        const left = b.left.map(block);
        return { ...b, left, right: b.right.map(block) };
      }
      case 'figure': {
        const id = thing(nth++);
        return { ...b, id, caption: line(b.caption) };
      }
      case 'table': {
        const id = thing(nth++);
        const caption = line(b.caption);
        const rows = b.rows.map((row) =>
          row.map((cell) => ({ ...cell, content: cell.content.map(block) })),
        );
        return { ...b, id, caption, rows };
      }
      case 'equation':
        return { ...b, id: thing(nth++) };
      case 'row':
        return { ...b, items: b.items.map(block) };
      case 'break':
        return b;
    }
  };
  const out = outline.map(block);
  if (asks.length)
    out.push({
      kind: 'paragraph',
      name: 'text',
      indent: 0,
      content: asks.map((ask) => ({ ...fieldOf(ask), id: asked(ask) })),
    });
  return out;
}
