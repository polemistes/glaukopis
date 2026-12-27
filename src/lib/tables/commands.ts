/** What can be done to tables, as ProseMirror commands. */

import { Fragment, type Node, type ResolvedPos, type Schema } from 'prosemirror-model';
import { GapCursor } from 'prosemirror-gapcursor';
import {
  NodeSelection,
  Selection,
  TextSelection,
  type Command,
  type EditorState,
  type Transaction,
} from 'prosemirror-state';
import {
  CellSelection,
  TableMap,
  __insertCells as insertCells,
  addRowAfter,
  columnIsHeader,
  goToNextCell,
  isInTable,
  mergeCells,
  nextCell,
  rowIsHeader,
  selectedRect,
  selectionCell,
  splitCell,
  toggleHeader,
} from 'prosemirror-tables';
import { placeForBlock, placeLetGo } from '$lib/editor/base/commands';
import {
  captionNode,
  groupAt,
  captionsAsBegun,
  hasCaptionAt,
  shortCaptionAt,
  removeGroup,
  withNewCaption,
} from '$lib/editor/base/captions';
import { captionKind } from '$lib/project/model/captions';
import { flow, stand, tableWidth, type Flow, type Stand } from '$lib/project/model/schema';
import { canStandBeside, inRow } from '$lib/figures/placing';
import { newId } from '$lib/util/id';

/** The most rows and columns a table is made with when it is asked for by its size. */
export const MOST_ROWS = 100;
export const MOST_COLUMNS = 20;

/**
 * The most rows and columns of text that are pasted into a table: those
 * of a table made from a file (the core's MAX_ROWS and MAX_COLUMNS in
 * crates/core/src/import/tables.rs), since a table in a text is not a
 * spreadsheet.
 */
export const PASTED_ROWS = 2000;
export const PASTED_COLUMNS = 100;

/** The length of the longest of the rows, counted without a spread, which has a limit. */
function widest(lengths: number[]): number {
  return lengths.reduce((w, n) => Math.max(w, n), 0);
}

/** A table that is to be made: what its cells hold, and what is said of it. */
export interface TableOf {
  /** What each cell holds, row by row. A line break parts paragraphs. */
  rows: string[][];
  /** Whether the first row holds the headings of the columns. */
  headerRow: boolean;
  /** Whether the first column holds the headings of the rows. */
  headerColumn: boolean;
  /** What its caption says, after what the document begins one with. */
  caption?: string;
}

// ---- making a table ----

/**
 * Whether what a cell holds is a number: figures, with a sign before them
 * or a sign for a share after, parted as any country parts them.
 */
export function isNumber(text: string): boolean {
  const t = text.trim();
  if (!/\d/.test(t)) return false;
  return /^[+\-−–]?\s?\d(?:[\d\s.,'’]*\d)?\s?[%‰]?$/.test(t);
}

/**
 * The columns that hold numbers: those in which every cell that holds
 * something, the headings apart, holds a number.
 */
export function numberColumns(given: TableOf): boolean[] {
  const width = widest(given.rows.map((r) => r.length));
  const out: boolean[] = [];
  for (let c = 0; c < width; c++) {
    if (given.headerColumn && c === 0) {
      out.push(false);
      continue;
    }
    const held = given.rows
      .slice(given.headerRow ? 1 : 0)
      .map((r) => (r[c] ?? '').trim())
      .filter(Boolean);
    out.push(held.length > 0 && held.every(isNumber));
  }
  return out;
}

/** The table as it stands in a text. Columns that hold numbers are set to the right. */
export function tableNode(schema: Schema, given: TableOf): Node | null {
  const { tabular, table, table_row, table_cell, table_header, paragraph } = schema.nodes;
  if (!tabular || !table || !table_row || !table_cell || !table_header) return null;
  const width = widest(given.rows.map((r) => r.length));
  if (!given.rows.length || !width) return null;
  const numbers = numberColumns(given);
  const rows = given.rows.map((row, r) =>
    table_row.create(
      null,
      Array.from({ length: width }, (_, c) => {
        const heading = (given.headerRow && r === 0) || (given.headerColumn && c === 0);
        const lines = (row[c] ?? '').split(/\r?\n/).map((l) => l.trim());
        const held = lines.some(Boolean) ? lines.filter(Boolean) : [''];
        return (heading ? table_header : table_cell).create(
          numbers[c] ? { align: 'right' } : null,
          held.map((line) => paragraph.create(null, line ? schema.text(line) : undefined)),
        );
      }),
    ),
  );
  return tabular.create({ id: newId() }, table.create(null, rows));
}

/** What a table that is made says in its caption, beside what the document begins one with. */
const saidOf = (given: TableOf): string => (given.caption ?? '').trim();

/** The table with its caption before it, begun as the document begins one: where it is to say something, or the document has it begin with something. */
export function captionedTable(state: EditorState, given: TableOf): Node[] | null {
  const table = tableNode(state.schema, given);
  const said = saidOf(given);
  if (!table) return null;
  const made = withNewCaption(state, table);
  if (!said) return made;
  const begun = made.length > 1 ? made[0] : captionNode(state.schema, 'table', []);
  return [begun.copy(begun.content.append(Fragment.from(state.schema.text(said)))), table];
}

/** An empty table of so many rows and columns. */
export function emptyTable(rows: number, columns: number, headerRow = true): TableOf {
  const r = Math.max(1, Math.min(MOST_ROWS, Math.round(rows) || 1));
  const c = Math.max(1, Math.min(MOST_COLUMNS, Math.round(columns) || 1));
  return {
    rows: Array.from({ length: r }, () => Array.from({ length: c }, () => '')),
    headerRow,
    headerColumn: false,
  };
}

/**
 * Puts a table into the text. `at` is where, when that is not where the
 * cursor is. The cursor goes into the first cell; or, where something is said
 * in its caption, that is selected, to be changed.
 */
export function insertTable(given: TableOf, at?: number): Command {
  return (state, dispatch) => {
    const type = state.schema.nodes.tabular;
    if (!type) return false;
    const where = at === undefined ? placeForBlock(state, type) : placeLetGo(state, type, at);
    if (!where) return false;
    const made = captionedTable(state, given);
    if (!made) return false;
    if (dispatch) {
      const tr = state.tr.replaceWith(where.from, where.to, made);
      const said = saidOf(given);
      if (said) {
        const end = where.from + 1 + made[0].content.size;
        tr.setSelection(TextSelection.create(tr.doc, end - said.length, end));
      } else {
        const table = made.length > 1 ? where.from + made[0].nodeSize : where.from;
        tr.setSelection(Selection.near(tr.doc.resolve(table + 2), 1));
      }
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

// ---- where the cursor is ----

export interface Around {
  /** Where the table stands in the text. */
  pos: number;
  node: Node;
}

/** The table the selection is in, or that is selected. */
export function tableAround(state: EditorState): Around | null {
  const { selection } = state;
  if (selection instanceof NodeSelection && selection.node.type.name === 'tabular')
    return { pos: selection.from, node: selection.node };
  const { $from } = selection;
  for (let d = $from.depth; d > 0; d--) {
    if ($from.node(d).type.name === 'tabular') return { pos: $from.before(d), node: $from.node(d) };
  }
  return null;
}

/** Where the rows of a table begin, given where the table stands in the text. */
function rowsOf(around: Around): { table: Node; start: number } | null {
  let found: { table: Node; start: number } | null = null;
  around.node.forEach((child, offset) => {
    if (child.type.name === 'table') found = { table: child, start: around.pos + 1 + offset + 1 };
  });
  return found;
}

/** What the tools of a table are shown by. */
export interface TableNow {
  pos: number;
  id: string;
  /** Whether the selection is among the cells, and is not the table as a whole. */
  cells: boolean;
  rows: number;
  columns: number;
  canJoin: boolean;
  canSplit: boolean;
  headerRow: boolean;
  headerColumn: boolean;
  /** Where what the cells that are selected hold stands; nothing, where they differ. */
  align: Stand | 'left' | null;
  /** Whether it has a caption, and what a list has for that, where it is said. */
  captioned: boolean;
  short: string;
  width: number;
  /** Where the table stands, and whether the text flows around it, where that is said of it. */
  stands: Stand;
  flow: Flow;
  /** Whether it stands in a row, or could stand beside what is before it. */
  beside: 'in' | 'can' | 'no';
}

export function tableNow(state: EditorState): TableNow | null {
  const around = tableAround(state);
  const inner = around && rowsOf(around);
  if (!around || !inner) return null;
  const map = TableMap.get(inner.table);
  const cells = isInTable(state);
  let align: TableNow['align'] = null;
  if (cells) {
    const rect = selectedRect(state);
    const seen = new Set<string>();
    for (const at of map.cellsInRect(rect))
      seen.add(stand(inner.table.nodeAt(at)?.attrs.align) || 'left');
    align = seen.size === 1 ? ([...seen][0] as Stand) : null;
  }
  return {
    pos: around.pos,
    id: String(around.node.attrs.id ?? ''),
    cells,
    rows: map.height,
    columns: map.width,
    canJoin: cells && mergeCells(state),
    canSplit: cells && splitCell(state),
    headerRow: rowIsHeader(map, inner.table, 0),
    headerColumn: columnIsHeader(map, inner.table, 0),
    align,
    captioned: hasCaptionAt(state, around.pos),
    short: shortCaptionAt(state, around.pos),
    width: tableWidth(around.node.attrs.width),
    stands: stand(around.node.attrs.align),
    flow: flow(around.node.attrs.flow),
    beside: inRow(state, around.pos) ? 'in' : canStandBeside(state, around.pos) ? 'can' : 'no',
  };
}

// ---- what is done to the whole table ----

/**
 * Does to the table what is done from among its cells, also where the table
 * is selected as a whole: what is selected stays so.
 */
export function inTable(command: Command): Command {
  return (state, dispatch, view) => {
    if (isInTable(state)) return command(state, dispatch, view);
    const around = tableAround(state);
    const inner = around && rowsOf(around);
    if (!inner) return false;
    const within = state.apply(
      state.tr.setSelection(Selection.near(state.doc.resolve(inner.start), 1)),
    );
    if (!isInTable(within)) return false;
    return command(
      within,
      dispatch &&
        ((tr: Transaction) => {
          try {
            tr.setSelection(state.selection.map(tr.doc, tr.mapping));
          } catch {
            // Where the cursor was is no more: it is where the command put it.
          }
          dispatch(tr);
        }),
      view,
    );
  };
}

/** Whether the first row holds the headings of the columns, and the first column those of the rows. */
export const headingRow: Command = inTable(toggleHeader('row'));
export const headingColumn: Command = inTable(toggleHeader('column'));

/** Where what the cells that are selected hold stands in them. */
export function alignCells(to: Stand | 'left'): Command {
  const value = to === 'left' ? '' : to;
  return (state, dispatch) => {
    if (!isInTable(state)) return false;
    const rect = selectedRect(state);
    const tr = state.tr;
    for (const at of rect.map.cellsInRect(rect)) {
      const cell = rect.table.nodeAt(at);
      if (cell && stand(cell.attrs.align) !== value)
        tr.setNodeMarkup(rect.tableStart + at, undefined, { ...cell.attrs, align: value });
    }
    if (!tr.docChanged) return false;
    if (dispatch) dispatch(tr);
    return true;
  };
}

/** Says something of the table the cursor is in, as how wide it is. */
export function setTable(change: Record<string, unknown>): Command {
  return (state, dispatch) => {
    const around = tableAround(state);
    if (!around) return false;
    if (dispatch)
      dispatch(
        state.tr.setNodeMarkup(around.pos, undefined, {
          ...around.node.attrs,
          ...change,
        }),
      );
    return true;
  };
}

/** Removes the table the cursor is in, with its captions. */
export const removeTable: Command = (state, dispatch) => {
  const around = tableAround(state);
  const tr = around && removeGroup(state, around.pos);
  if (!tr) return false;
  if (dispatch) dispatch(tr.scrollIntoView());
  return true;
};

/** Whether nothing is written in the table, and no image stands in it. */
export function isBlank(tabular: Node): boolean {
  let blank = true;
  tabular.descendants((node) => {
    if (node.isInline || node.isAtom) blank = false;
    return blank;
  });
  return blank;
}

// ---- keys ----

/** Whether the cursor is in the first or the last cell of its table. */
function atCell(state: EditorState, which: 'first' | 'last'): boolean {
  if (!isInTable(state)) return false;
  const $cell = selectionCell(state);
  const table = $cell.node(-1);
  const map = TableMap.get(table);
  const at = $cell.pos - $cell.start(-1);
  return at === (which === 'first' ? map.map[0] : map.map[map.map.length - 1]);
}

/** The table that the cursor stands in a caption before; nothing elsewhere. */
function captionOf(state: EditorState): Around | null {
  const { $from, empty } = state.selection;
  if (!empty || $from.depth < 1 || $from.parent.type.name !== 'paragraph') return null;
  const parent = $from.node(-1);
  let pos = $from.after();
  for (let n = $from.index(-1) + 1; n < parent.childCount; n++) {
    const node = parent.child(n);
    if (node.type.name === 'tabular') {
      const group = groupAt(state, pos);
      return group && group.from <= $from.before() ? { pos, node } : null;
    }
    if (!node.isTextblock) return null;
    pos += node.nodeSize;
  }
  return null;
}

/**
 * Tab: to the next cell, and from the last cell to a new row. From the
 * caption before the table, to its first cell.
 */
export const tabForward: Command = (state, dispatch, view) => {
  const captioned = captionOf(state);
  if (captioned) {
    const inner = rowsOf(captioned);
    if (!inner) return false;
    if (dispatch) {
      const first = Selection.near(state.doc.resolve(inner.start), 1);
      dispatch(state.tr.setSelection(first).scrollIntoView());
    }
    return true;
  }
  if (!isInTable(state)) return false;
  if (goToNextCell(1)(state, dispatch, view)) return true;
  if (!dispatch) return true;
  // The row is added, and the cursor goes into it, as one step.
  let added: Transaction | null = null;
  addRowAfter(state, (tr) => (added = tr));
  if (!added) return true;
  const after = state.apply(added);
  goToNextCell(1)(after, (tr) => {
    (added as Transaction).setSelection(tr.selection.map(tr.doc, tr.mapping));
  });
  dispatch((added as Transaction).scrollIntoView());
  return true;
};

/** Shift-Tab: to the cell before, and from the first cell to the caption before the table, where there is one. */
export const tabBack: Command = (state, dispatch, view) => {
  if (!isInTable(state)) return false;
  if (goToNextCell(-1)(state, dispatch, view)) return true;
  const around = tableAround(state);
  if (!around || !atCell(state, 'first')) return true;
  const group = groupAt(state, around.pos);
  if (dispatch && group && group.from < around.pos)
    dispatch(
      state.tr.setSelection(TextSelection.create(state.doc, around.pos - 1)).scrollIntoView(),
    );
  return true;
};

/**
 * Backspace at the beginning of the first cell of a table in which nothing
 * is written: the table was not wanted, and is taken away. In a table that holds something the key does what it does
 * in any text, and does not harm the table.
 */
export const removeBlankTable: Command = (state, dispatch) => {
  const { selection } = state;
  if (!selection.empty || !atCell(state, 'first')) return false;
  if (selection.$from.parentOffset > 0 || selection.$from.index(-1) > 0) return false;
  const around = tableAround(state);
  if (!around || !isBlank(around.node) || !captionsAsBegun(state, around.pos)) return false;
  return removeTable(state, dispatch);
};

/** The cursor in the nearest row of a table that is come to from over it or from under it. */
function into(state: EditorState, around: Around, dir: -1 | 1): Selection | null {
  const inner = rowsOf(around);
  if (!inner) return null;
  const map = TableMap.get(inner.table);
  const cell = dir > 0 ? map.map[0] : map.map[map.map.length - map.width];
  return Selection.near(state.doc.resolve(inner.start + cell + 1), 1);
}

/** The cursor beside a table, in what stands before it or after it; between, where there is nothing. */
function beside(state: EditorState, around: Around, dir: -1 | 1): Selection | null {
  const edge = dir < 0 ? around.pos : around.pos + around.node.nodeSize;
  const $edge = state.doc.resolve(edge);
  const next = dir < 0 ? $edge.nodeBefore : $edge.nodeAfter;
  if (next?.type.name === 'tabular')
    return into(state, { pos: dir < 0 ? edge - next.nodeSize : edge, node: next }, dir);
  if (next) {
    const found = Selection.findFrom($edge, dir, true);
    // Not beyond what stands next to it.
    if (found && (dir < 0 ? found.from >= edge - next.nodeSize : found.to <= edge + next.nodeSize))
      return found;
  }
  // What GapCursor knows of a place it is not told of here: see prosemirror-gapcursor.
  const valid = (GapCursor as unknown as { valid: ($pos: ResolvedPos) => boolean }).valid;
  if (valid($edge)) return new GapCursor($edge);
  return Selection.findFrom($edge, dir, true);
}

/** The arrows up and down at the edges of a table: the cursor goes where the eye goes. */
export function leaveByArrow(dir: -1 | 1): Command {
  return (state, dispatch, view) => {
    const { selection } = state;
    if (!view || !(selection instanceof TextSelection) || !selection.empty) return false;
    const around = tableAround(state);
    const inner = around && rowsOf(around);
    if (!around || !inner) return false;
    if (!view.endOfTextblock(dir < 0 ? 'up' : 'down')) return false;
    if (!isInTable(state)) return false;
    const $cell = selectionCell(state);
    const { $from } = selection;
    // Only from the first or the last paragraph of the cell, in a row at the edge.
    const edge =
      dir < 0 ? $from.index(-1) === 0 : $from.indexAfter(-1) === $cell.nodeAfter?.childCount;
    if (!edge || nextCell($cell, 'vert', dir)) return false;
    const to = beside(state, around, dir);

    if (!to || to.eq(selection)) return false;
    if (dispatch) dispatch(state.tr.setSelection(to).scrollIntoView());
    return true;
  };
}

// ---- pasting ----

/** Text that has more rows or columns than a table takes from it, with how many it has. */
export interface TooLarge {
  tooLarge: true;
  rows: number;
  columns: number;
}

/**
 * Text in which tabs part the values, as the cells of a table. Nothing,
 * where it has no tabs; how large it is, where it has more rows or columns
 * than a table takes.
 */
export function cellsOfText(
  schema: Schema,
  text: string,
): { width: number; height: number; rows: Fragment[] } | TooLarge | null {
  if (!text.includes('\t')) return null;
  const { table_cell, paragraph } = schema.nodes;
  if (!table_cell || !paragraph) return null;
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n');
  const width = widest(lines.map((l) => l.split('\t').length));
  if (lines.length > PASTED_ROWS || width > PASTED_COLUMNS)
    return { tooLarge: true, rows: lines.length, columns: width };
  const rows = lines.map((line) => {
    const values = line.split('\t');
    return Fragment.from(
      Array.from({ length: width }, (_, c) => {
        const value = (values[c] ?? '').trim();
        return table_cell.create(
          null,
          paragraph.create(null, value ? schema.text(value) : undefined),
        );
      }),
    );
  });
  return { width, height: rows.length, rows };
}

/**
 * Fills the cells from where the cursor is with text in which tabs part
 * the values. Text with more rows or columns than a table takes is not
 * pasted at all, rather than cut, and `refused` is told how large it is;
 * the paste is still taken as done, so that it does not land in the cell
 * as tens of thousands of lines.
 */
export function pasteText(text: string, refused?: (size: TooLarge) => void): Command {
  return (state, dispatch) => {
    if (!isInTable(state)) return false;
    const cells = cellsOfText(state.schema, text);
    if (!cells) return false;
    if ('tooLarge' in cells) {
      if (dispatch) refused?.(cells);
      return true;
    }
    if (dispatch) {
      const $cell = selectionCell(state);
      const start = $cell.start(-1);
      const rect =
        state.selection instanceof CellSelection
          ? selectedRect(state)
          : TableMap.get($cell.node(-1)).findCell($cell.pos - start);
      insertCells(state, dispatch, start, rect, cells);
    }
    return true;
  };
}

/**
 * What was copied from a spreadsheet or a page, in which a table is a
 * `<table>` and nothing more, as this text has its tables: what it had for a
 * caption is a paragraph before it.
 * What was copied from a text of ours is as it should be, but for cells
 * that were copied by themselves, which become a table of their own.
 */
export function tablesOfHtml(html: string): string {
  if (!/<(table|tr)[\s>]/i.test(html)) return html;
  const read = new DOMParser().parseFromString(html, 'text/html');
  const mended = saneSpans(read);
  const ours = read.querySelector('[data-pm-slice]');
  if (ours) {
    const rows = [...read.querySelectorAll('tr')];
    if (!rows.length || read.querySelector('figure[data-table]'))
      return mended ? read.body.innerHTML : html;
    const figure = wrap(read, rows);
    figure.setAttribute('data-pm-slice', '0 0 []');
    return figure.outerHTML;
  }
  for (const table of [...read.querySelectorAll('table')]) {
    // A table within a table is what the cell holds, which is text here.
    if (table.parentElement?.closest('table, figure[data-table]')) continue;
    const said = table.querySelector(':scope > caption');
    said?.remove();
    const figure = wrap(read, null);
    table.replaceWith(figure);
    figure.append(table);
    if (said?.textContent?.trim()) {
      const caption = read.createElement('p');
      caption.setAttribute('data-kind', captionKind('table'));
      caption.append(...said.childNodes);
      figure.before(caption);
    }
  }
  return read.body.innerHTML;
}

/** What is pasted among the cells of a table, as it is but for its spans. */
export function cellsOfHtml(html: string): string {
  const read = new DOMParser().parseFromString(html, 'text/html');
  return saneSpans(read) ? read.body.innerHTML : html;
}

/** The most columns and rows a cell may span, as HTML has it. */
const MOST_SPANNED_COLUMNS = 1000;
const MOST_SPANNED_ROWS = 65534;

/**
 * Gives every cell a span of at least one column and one row, and no more
 * than HTML allows. A page may say `rowspan="0"` (to the end of its part of
 * the table), or 0, -1 or a word, and the tables of the editor take each as
 * it is: a cell with no place in the table, in which every tool of the table
 * throws while the cursor is there. Returns whether a span was changed.
 */
function saneSpans(doc: Document): boolean {
  let changed = false;
  for (const cell of doc.querySelectorAll('td, th')) {
    for (const [name, most] of [
      ['colspan', MOST_SPANNED_COLUMNS],
      ['rowspan', MOST_SPANNED_ROWS],
    ] as const) {
      const said = cell.getAttribute(name);
      if (said === null) continue;
      const span = String(Math.min(most, Math.max(1, Math.floor(Number(said)) || 1)));
      if (span !== said) {
        cell.setAttribute(name, span);
        changed = true;
      }
    }
  }
  return changed;
}

function wrap(doc: Document, rows: Element[] | null): HTMLElement {
  const figure = doc.createElement('figure');
  figure.setAttribute('data-table', '');
  if (rows) {
    const table = doc.createElement('table');
    const body = doc.createElement('tbody');
    body.append(...rows);
    table.append(body);
    figure.append(table);
  }
  return figure;
}
