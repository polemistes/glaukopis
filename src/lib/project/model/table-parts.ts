/**
 * The columns, the rows and the cells of a table, and what is said of one of
 * them alone on the pages. It is told and shown by their numbers, as the core
 * counts them (`column-2:columnWidth`, `cells.rs`), and kept by their place, so that
 * it follows its column through every change of the table and does nothing
 * where that is gone.
 *
 * A place in a text is else kept as a relative position, which follows the
 * thing in the shared document. That will not do here: a heading that is made an
 * ordinary cell, and a cell that goes over several rows of which the first is
 * taken out, is another thing there. And a column is nothing in the document, but
 * a cell in each row.
 *
 * So what something is said of has a mark of its own in the text (`part`, an
 * attribute that `project/model/schema.ts` knows): a row one, a cell one, and a column
 * one in its cells. It goes with the cell wherever the editor puts it
 * (`tables/same-cells.ts`). The mark is the number that the part
 * has in the shared document, so two who say something of the same at once have
 * written the same; and a part that has lost its mark is still known by that number.
 */

import * as Y from 'yjs';
import { newId } from '$lib/util/id';

/** What a part of a table says to be found again. */
const MARK = 'part';

/** Whether a change of a text is of such marks alone, and the text the same as it was. */
export const isOfMarks = (event: Y.YEvent<Y.AbstractType<unknown>>): boolean =>
  event instanceof Y.YXmlEvent &&
  event.attributesChanged.size > 0 &&
  // What the event knows and does not say it knows: whether something in it came or went.
  !(event as unknown as { childListChanged: boolean }).childListChanged &&
  [...event.attributesChanged].every((name) => name === MARK);

/** The most cells that a column is known by; in a longer table they are spread over all of it. */
const WITNESSES = 64;

const OF = ['column', 'row', 'cell'] as const;

/** What is said of one part of a table, as the document holds it. */
export interface PartSaid {
  of: (typeof OF)[number];
  /** The marks it is found by: one, or of a column those of its cells. */
  by: string[];
  said: Record<string, unknown>;
}

type Said = Record<string, unknown>;

interface Cell {
  node: Y.XmlElement;
  row: number;
  /** Its number in the row, and the column it begins in. */
  nth: number;
  column: number;
  columns: number;
}

const elements = (part: Y.XmlElement) =>
  part.toArray().filter((child) => child instanceof Y.XmlElement) as Y.XmlElement[];
const over = (cell: Y.XmlElement, what: 'colspan' | 'rowspan') =>
  Math.max(1, Number(cell.getAttribute(what) as unknown) || 1);

/** The rows of a table that have cells, which are those that the core is given (`text.ts`). */
function rowsOf(tabular: Y.XmlElement): Y.XmlElement[] {
  const table = elements(tabular).find((child) => child.nodeName === 'table');
  return table ? elements(table).filter((row) => elements(row).length) : [];
}

/** Every cell with the column it begins in, as the core finds that (`spread` of `cells.rs`). */
function cellsOf(rows: readonly Y.XmlElement[]): Cell[] {
  /** Down to which row each column is taken by a cell over it. */
  const taken: number[] = [];
  return rows.flatMap((of, row) => {
    let column = 0;
    return elements(of).map((node, nth) => {
      while ((taken[column] ?? 0) > row) column++;
      const columns = over(node, 'colspan');
      const cell = { node, row, nth, column, columns };
      for (let end = column + columns; column < end; column++)
        taken[column] = row + over(node, 'rowspan');
      return cell;
    });
  });
}

/** The number of a part in the shared document. */
const numberOf = (node: Y.XmlElement) => {
  const id = node._item?.id;
  return id ? `${id.client}-${id.clock}` : '';
};
/** What a part is found by. */
const markOf = (node: Y.XmlElement) =>
  (node.getAttribute(MARK) as string | null | undefined) || numberOf(node);

/** Each by its mark; the first of those that have the same, as the two that a cell was split in. */
function byMark<T>(all: readonly T[], node: (one: T) => Y.XmlElement): Map<string, T> {
  const out = new Map<string, T>();
  for (const one of all) {
    const mark = markOf(node(one));
    if (!out.has(mark)) out.set(mark, one);
  }
  return out;
}

/** So many of some, the first and the last among them and the others as far from each other. */
function spread<T>(all: readonly T[], most: number): T[] {
  if (all.length <= most) return [...all];
  const step = (all.length - 1) / (most - 1);
  return Array.from({ length: most }, (_, n) => all[Math.round(n * step)]);
}

/** A table as it stands, gone through once for all that is said of its parts. */
class Parts {
  readonly rows: Y.XmlElement[];
  readonly cells: Cell[];
  readonly #row: Map<string, Y.XmlElement>;
  readonly #cell: Map<string, Cell>;

  constructor(tabular: Y.XmlElement) {
    this.rows = rowsOf(tabular);
    this.cells = cellsOf(this.rows);
    this.#row = byMark(this.rows, (row) => row);
    this.#cell = byMark(this.cells, (cell) => cell.node);
  }

  /** What a part is called now, `column-2`; nothing where it is gone. */
  name({ of, by }: PartSaid): string | null {
    if (of === 'row') {
      const row = this.#row.get(by[0]);
      return row ? `row-${this.rows.indexOf(row) + 1}` : null;
    }
    const found = by.flatMap((mark) => this.#cell.get(mark) ?? []);
    if (!found.length) return null;
    if (of === 'cell') return `cell-${found[0].row + 1}-${found[0].nth + 1}`;
    // The cells of a column may come to differ, as where two changed the table at once: it is where
    // most of them are.
    const at = new Map<number, number>();
    for (const { column } of found) at.set(column, (at.get(column) ?? 0) + 1);
    const [[column]] = [...at].sort((a, b) => b[1] - a[1]);
    return `column-${column + 1}`;
  }

  /** The marks of a part, by what it is called now, put where they are wanting; nothing where there is none such. */
  marks(name: string): Pick<PartSaid, 'of' | 'by'> | null {
    const [of, ...numbers] = name.split('-');
    const [first, second] = numbers.map((n) => Number(n) - 1);
    if (of === 'row') {
      const row = this.rows[first];
      return row ? { of, by: [this.#mark(row, this.#row, row)] } : null;
    }
    const all = this.cells.filter((cell) =>
      of === 'cell' ? cell.row === first && cell.nth === second : cell.column === first,
    );
    const alone = all.filter((cell) => cell.columns === 1);
    const cells = of === 'column' && alone.length ? alone : all;
    if ((of !== 'cell' && of !== 'column') || !cells.length) return null;
    const by = spread(cells, WITNESSES).map((cell) => this.#mark(cell.node, this.#cell, cell));
    return { of, by };
  }

  /** The mark of a part, written on it; another than it had where one before it has the same. */
  #mark<T>(node: Y.XmlElement, known: Map<string, T>, part: T): string {
    let mark = markOf(node);
    if (known.get(mark) !== part) known.set((mark = newId()), part);
    if (node.getAttribute(MARK) !== mark) node.setAttribute(MARK, mark);
    return mark;
  }
}

/** Of what is said, that of a part by what the part is called, `column-2`; that of the whole with no name. */
function parted(said: Said): Map<string, Said> {
  const out = new Map<string, Said>([['', {}]]);
  for (const [name, value] of Object.entries(said)) {
    const [, part = '', own] = /^((?:column|row)-\d+|cell-\d+-\d+):(.*)$/.exec(name) ?? [];
    if (!out.has(part)) out.set(part, {});
    out.get(part)![own ?? name] = value;
  }
  return out;
}

/**
 * What is said of a table, with what is of its parts as the document is to hold it: part of the
 * change that writes it, since the parts are marked. What is of a part that is not there is left out.
 */
export function keptByPart(tabular: Y.XmlElement, said: Said): { said: Said; parts: PartSaid[] } {
  const all = parted(said);
  const whole = all.get('')!;
  if (all.size === 1) return { said: whole, parts: [] };
  const table = new Parts(tabular);
  const parts = [...all].flatMap(([name, own]) => {
    const marks = name ? table.marks(name) : null;
    return marks ? [{ ...marks, said: own }] : [];
  });
  return { said: whole, parts };
}

/** What is said of the parts of a table by what they are called now, and what is of those that are gone. */
export function saidOfParts(
  tabular: Y.XmlElement,
  parts: readonly PartSaid[],
): { said: Said; gone: PartSaid[] } {
  const table = new Parts(tabular);
  const said: Said = {};
  const gone: PartSaid[] = [];
  for (const part of parts) {
    const name = table.name(part);
    if (name === null) gone.push(part);
    else for (const [own, value] of Object.entries(part.said)) said[`${name}:${own}`] = value;
  }
  return { said, gone };
}

/** The parts that a value of the document says something of; those that another program wrote amiss are none. */
export const partsIn = (value: unknown): PartSaid[] =>
  (Array.isArray(value) ? (value as Partial<PartSaid>[]) : []).filter(
    (part): part is PartSaid =>
      !!part && OF.some((of) => of === part.of) && Array.isArray(part.by) && !!part.said,
  );
