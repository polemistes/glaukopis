import { EditorState, TextSelection, type Command } from 'prosemirror-state';
import {
  CellSelection,
  addColumnAfter,
  addColumnBefore,
  addRowAfter,
  addRowBefore,
  deleteColumn,
  deleteRow,
  mergeCells,
  splitCell,
} from 'prosemirror-tables';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin, yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { bodyPlugins } from '$lib/editor/plugins';
import { bodySchema } from './schema';
import { alignCells, headingColumn, headingRow, pasteText } from '$lib/tables/commands';
import { writeBody } from './blocks';
import { makePortable, portableWhole } from '$lib/projects/portable';
import { Project } from './project.svelte';
import type { Block, TableBlock } from '$lib/api/text';
import { PROJECT } from './types';

/** What is said of a column, a row and a cell of a table, which is to follow them (`table-parts.ts`). */

let views: EditorView[] = [];
afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  document.body.innerHTML = '';
});

const FROM = { steps: [{ block: 1 }], at: 0 };

const para = (text: string): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content: text ? [{ kind: 'text', text, marks: {} }] : [],
});

/** A document with a table in which the cells hold these words, row by row, the first row being headings. */
function project(rows: string[][]): Project {
  const p = new Project(null);
  p.begin('A book');
  const table: TableBlock = {
    kind: 'table',
    id: 't',
    rows: rows.map((row, r) =>
      row.map((text) => ({ content: [para(text)], colspan: 1, rowspan: 1, header: r === 0 })),
    ),
    width: 0,
  };
  p.transact(() => writeBody(p.fragment(PROJECT, 'body')!, [para('One'), table, para('Two')]));
  p.undoManager.clear();
  return p;
}

/** A table with words in its first row and its first column, and nothing in the rest. */
const sparse = (rows = 4, columns = 4) =>
  project(
    Array.from({ length: rows }, (_, r) =>
      Array.from({ length: columns }, (_, c) => (r === 0 ? `h${c}` : c === 0 ? `r${r}` : '')),
    ),
  );

/** The text in an editor, as it is shown in the window. */
function editor(p: Project): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const plugins = bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} });
  const state = EditorState.create({
    schema: bodySchema,
    plugins: [ySyncPlugin(p.fragment(PROJECT, 'body')!), ...plugins],
  });
  const view = new EditorView(place, { state });
  views.push(view);
  return view;
}

/** Where the cells stand in the text, row by row. */
function cells(v: EditorView): number[][] {
  const out: number[][] = [];
  v.state.doc.descendants((node, pos) => {
    if (node.type.name === 'table_row') out.push([]);
    if (node.type.name.startsWith('table_') && node.type.spec.tableRole?.includes('cell'))
      out.at(-1)!.push(pos);
    return true;
  });
  return out;
}

/** Does something with the cursor in a cell, or with the cells from one to another selected. */
function does(v: EditorView, command: Command, at: [number, number], to?: [number, number]) {
  const all = cells(v);
  const pos = ([row, n]: [number, number]) => all[row][n];
  const { tr, doc } = v.state;
  v.dispatch(
    tr.setSelection(
      to ? CellSelection.create(doc, pos(at), pos(to)) : TextSelection.create(doc, pos(at) + 2),
    ),
  );
  return command(v.state, v.dispatch);
}

const says = (p: Project, said: Record<string, unknown>, id?: string) =>
  p.adjust(PROJECT, { on: 'table', from: FROM, said }, id);
/** What is said of the table now, by what its parts are called now. */
const said = (p: Project) =>
  Object.assign({}, ...p.adjustmentsOf(PROJECT).map((one) => one.said)) as Record<string, unknown>;

describe('what is said of a part of a table', () => {
  it('follows its column, its row and its cell when others are put in before them, also where they hold nothing', () => {
    const p = sparse();
    const v = editor(p);
    const of = { 'column-2:columnWidth': 90, 'row-3:ground': '#eeeeee', 'cell-3-2:weight': 700 };
    says(p, { width: 300, ...of });
    expect(said(p)).toEqual({ width: 300, ...of });
    does(v, addColumnBefore, [1, 1]);
    expect(said(p)).toEqual({
      width: 300,
      'column-3:columnWidth': 90,
      'row-3:ground': '#eeeeee',
      'cell-3-3:weight': 700,
    });
    does(v, addRowBefore, [2, 0]);
    does(v, addRowAfter, [1, 0]);
    expect(said(p)).toMatchObject({ 'row-5:ground': '#eeeeee', 'cell-5-3:weight': 700 });
    // What is put in after them moves nothing.
    does(v, addColumnAfter, [4, 2]);
    does(v, addRowAfter, [4, 2]);
    does(v, deleteColumn, [0, 0]);
    does(v, deleteRow, [1, 0]);
    expect(said(p)).toEqual({
      width: 300,
      'column-2:columnWidth': 90,
      'row-4:ground': '#eeeeee',
      'cell-4-2:weight': 700,
    });
  });

  it('does nothing once that is gone, and is there when it is brought back', () => {
    const p = sparse();
    const v = editor(p);
    says(p, { 'column-2:columnWidth': 90, 'column-4:ground': '#eeeeee', 'row-2:weight': 700 });
    p.checkpoint();
    does(v, deleteColumn, [1, 1]);
    p.checkpoint();
    expect(said(p)).toEqual({ 'column-3:ground': '#eeeeee', 'row-2:weight': 700 });
    does(v, deleteRow, [1, 1]);
    p.checkpoint();
    expect(said(p)).toEqual({ 'column-3:ground': '#eeeeee' });
    p.undo();
    p.undo();
    const all = { 'column-2:columnWidth': 90, 'column-4:ground': '#eeeeee', 'row-2:weight': 700 };
    expect(said(p)).toEqual(all);
    does(v, addColumnBefore, [1, 0]);
    expect(said(p)).toMatchObject({ 'column-3:columnWidth': 90, 'column-5:ground': '#eeeeee' });
    p.undo();
    // What was said is undone too, and done again.
    p.undo();
    expect(p.adjustmentsOf(PROJECT)).toEqual([]);
    p.redo();
    expect(said(p)).toEqual(all);
  });

  it('is nothing at all where all that it was said of is gone', () => {
    const p = sparse();
    const v = editor(p);
    says(p, { 'column-2:columnWidth': 90 });
    does(v, deleteColumn, [1, 1]);
    expect(p.adjustmentsOf(PROJECT)).toEqual([]);
  });

  it('follows through cells that are made headings, joined, parted, aligned and pasted over', () => {
    const p = sparse();
    const v = editor(p);
    const of = { 'column-1:columnWidth': 90, 'row-1:ground': '#eeeeee', 'cell-1-1:weight': 700 };
    says(p, of);
    // A heading made a cell, and a cell a heading, is another in the document.
    does(v, headingColumn, [1, 1]);
    does(v, headingRow, [1, 1]);
    does(v, headingRow, [1, 1]);
    expect(said(p)).toEqual(of);
    does(v, alignCells('right'), [0, 0], [3, 3]);
    does(v, mergeCells, [0, 0], [1, 1]);
    expect(said(p)).toEqual(of);
    does(v, splitCell, [0, 0]);
    expect(said(p)).toEqual(of);
    // Of the two that a cell was parted in, the other can be said something of as well.
    says(p, { ...said(p), 'cell-1-2:weight': 500 }, p.adjustmentsOf(PROJECT)[0].id);
    expect(said(p)).toEqual({ ...of, 'cell-1-2:weight': 500 });
    does(v, addColumnBefore, [2, 0]);
    expect(said(p)).toEqual({
      'column-2:columnWidth': 90,
      'row-1:ground': '#eeeeee',
      'cell-1-2:weight': 700,
      'cell-1-3:weight': 500,
    });
    does(v, pasteText('a\tb\tc\nd\te\tf\ng\th\ti\nj\tk\tl'), [0, 0]);
    expect(said(p)).toMatchObject({ 'column-2:columnWidth': 90, 'cell-1-2:weight': 700 });
    does(v, addColumnBefore, [2, 0]);
    expect(said(p)).toMatchObject({ 'column-3:columnWidth': 90, 'cell-1-3:weight': 700 });
  });

  it('is of the column that is seen, where cells go over several', () => {
    const p = sparse();
    const v = editor(p);
    // A cell over the first two rows, and one over the second and the third column.
    does(v, mergeCells, [0, 0], [1, 0]);
    does(v, mergeCells, [2, 1], [2, 2]);
    // The second row begins in the second column.
    says(p, { 'column-2:columnWidth': 90, 'column-4:columnWidth': 40, 'cell-2-1:weight': 700 });
    does(v, addColumnBefore, [3, 1]);
    expect(said(p)).toEqual({
      'column-3:columnWidth': 90,
      'column-5:columnWidth': 40,
      'cell-2-2:weight': 700,
    });
    // A cell that goes over the row that is taken out goes on in the next, and the row does not.
    says(p, { 'row-1:ground': '#eeeeee', 'row-2:ground': '#dddddd', 'cell-1-1:size': 9 }, 'two');
    does(v, deleteRow, [0, 2]);
    expect(said(p)).toEqual({
      'column-3:columnWidth': 90,
      'column-5:columnWidth': 40,
      'cell-1-3:weight': 700,
      'row-1:ground': '#dddddd',
      'cell-1-1:size': 9,
    });
  });

  it('is kept while one writer says it and another changes the table, with cells that hold nothing', () => {
    const a = sparse();
    const b = new Project(null);
    b.load(Y.encodeStateAsUpdate(a.doc), []);
    const meet = () => {
      Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc), 'remote');
      Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc), 'remote');
    };
    editor(a);
    const w = editor(b);
    does(w, addColumnBefore, [1, 1]);
    says(a, { 'column-2:columnWidth': 90, 'row-3:ground': '#eeeeee' });
    meet();
    for (const p of [a, b])
      expect(said(p)).toEqual({ 'column-3:columnWidth': 90, 'row-3:ground': '#eeeeee' });
    // Both say something of the same at once, and of the cell of it.
    says(a, { 'cell-2-2:weight': 700 }, 'a');
    says(b, { 'cell-2-2:ground': '#eeeeee' }, 'b');
    meet();
    does(w, deleteColumn, [1, 0]);
    meet();
    for (const p of [a, b])
      expect(said(p)).toMatchObject({ 'cell-2-1:weight': 700, 'cell-2-1:ground': '#eeeeee' });

    // One takes the column out, the other says something else meanwhile; and the first wants it back.
    const id = a.adjustmentsOf(PROJECT).find((one) => 'row-3:ground' in one.said)!.id;
    b.checkpoint();
    does(w, deleteColumn, [1, 1]);
    b.checkpoint();
    meet();
    says(a, { 'row-3:ground': '#dddddd' }, id);
    meet();
    expect(said(b)).not.toHaveProperty('column-2:columnWidth');
    b.undo();
    meet();
    for (const p of [a, b])
      expect(said(p)).toMatchObject({ 'column-2:columnWidth': 90, 'row-3:ground': '#dddddd' });
    does(w, deleteColumn, [1, 1]);
    meet();
    a.letAdjustmentGo(PROJECT, id);
    b.undo();
    meet();
    expect(said(a)).toMatchObject({ 'column-2:columnWidth': 90 });
    expect(said(a)).not.toHaveProperty('row-3:ground');
  });

  it('goes with the table to another document, and is there of the same', () => {
    const p = sparse();
    const v = editor(p);
    const of = { width: { by: -20 }, 'column-2:columnWidth': 40, 'row-2:ground': '#eeeeee' };
    says(p, of);
    does(v, addColumnBefore, [1, 0]);
    const q = new Project(null);
    q.begin('Other');
    const [whole] = makePortable(q, portableWhole(p), { under: PROJECT });
    const there = () => q.adjustmentsOf(whole)[0].said;
    expect(there()).toEqual({
      width: { by: -20 },
      'column-3:columnWidth': 40,
      'row-2:ground': '#eeeeee',
    });
    const table = (q.fragment(whole, 'body')!.get(1) as Y.XmlElement).get(0) as Y.XmlElement;
    q.transact(() => table.delete(0, 1));
    expect(there()).toMatchObject({ 'column-3:columnWidth': 40, 'row-1:ground': '#eeeeee' });
    // What was said of a part that is not there is not taken.
    says(p, {
      'column-9:columnWidth': 40,
      'cell-2-7:size': 9,
      'row-0:size': 9,
      'column-1:size': 9,
    });
    expect(p.adjustmentsOf(PROJECT).some((one) => 'column-9:columnWidth' in one.said)).toBe(false);
    expect(said(p)).toHaveProperty('column-1:size', 9);
  });

  it('costs the text nothing where nothing is said of a part', () => {
    const p = sparse();
    editor(p);
    const before = p.fragment(PROJECT, 'body')!.toString();
    says(p, { width: 300 });
    expect(p.fragment(PROJECT, 'body')!.toString()).toBe(before);
    // Nor is the text another where something is: what is taken on the pages stays taken.
    const [stamp, read] = [p.stampOf(PROJECT), p.blocksOf(PROJECT)];
    says(p, { 'column-2:columnWidth': 90, 'row-1:size': 9 });
    expect(p.stampOf(PROJECT)).toBe(stamp);
    expect(p.blocksOf(PROJECT)).toBe(read);
    // Of a long table, a column is known by some of its cells, and lives through the loss of most.
    const long = sparse(500, 3);
    says(long, { 'column-2:columnWidth': 90 });
    const text = long.fragment(PROJECT, 'body')!.toString();
    expect(text.match(/ part="/g)).toHaveLength(64);
    const table = (long.fragment(PROJECT, 'body')!.get(1) as Y.XmlElement).get(0) as Y.XmlElement;
    long.transact(() => table.delete(0, 490));
    expect(said(long)).toEqual({ 'column-2:columnWidth': 90 });
  });

  it.each([
    ['one writer does to a table', 1],
    ['two writers do to a table at once', 2],
  ])('is where its column and its row are, whatever %s', (_, writers) => {
    let seed = 7;
    const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let round = 0; round < 12; round++) {
      const a = sparse(5, 5);
      const b = new Project(null);
      b.load(Y.encodeStateAsUpdate(a.doc), []);
      const both = [a, b].map((p) => ({ p, v: editor(p) }));
      const meet = () => {
        Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc), 'remote');
        Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc), 'remote');
      };
      const name = (p: Project, id: string, value: string) => {
        const [first] = p.blocksOf(PROJECT).filter((block) => block.kind === 'table');
        const words = first.rows.map((row) =>
          row.map(({ content: [c] }) =>
            c.kind === 'paragraph' && c.content[0]?.kind === 'text' ? c.content[0].text : '',
          ),
        );
        const n =
          id === 'column'
            ? Math.max(...words.map((w) => w.indexOf(value)))
            : words.findIndex((w) => w.includes(value));
        return n < 0 ? null : `${id}-${n + 1}:size`;
      };
      says(both[next(writers)].p, { 'column-3:size': 7, 'row-3:size': 8, 'column-5:size': 9 });
      const done: string[] = [];
      for (let step = 0; step < 14; step++) {
        const { p, v } = both[next(writers)];
        const all = cells(v);
        // The row and the column stay that hold the words that the rest is known by.
        const holds = (of: (row: number, n: number) => boolean, word: string) =>
          all.some((cells, r) =>
            cells.some((pos, n) => of(r, n) && v.state.doc.nodeAt(pos)!.textContent.includes(word)),
          );
        const row = next(all.length);
        const column = next(all[0].length);
        const what = next(9);
        done.push(`${v === both[0].v ? 'a' : 'b'} ${what} ${row}-${column}`);
        if (what === 0) does(v, addColumnBefore, [row, column]);
        else if (what === 1) does(v, addColumnAfter, [row, column]);
        else if (what === 2) does(v, addRowAfter, [row, column]);
        else if (what === 3 && !holds((_, n) => n === column, 'r'))
          does(v, deleteColumn, [row, column]);
        else if (what === 4 && !holds((r) => r === row, 'h')) does(v, deleteRow, [row, column]);
        // With two, a heading that is made a cell, and a row that comes back, are without the column
        // that the other put in meanwhile: then the rows are of different lengths in the document, and
        // what is one column is no longer told by the words over it.
        else if (what === 5 && writers === 1)
          does(v, [headingRow, headingColumn][next(2)], [row, column]);
        else if (what === 6 && writers === 1) p.undo();
        else does(v, addRowBefore, [row, column]);
        p.checkpoint();
        if (next(3) === 0 || step === 13) meet();
        for (const { p } of both) {
          if (!p.adjustmentsOf(PROJECT).length) continue;
          const there = (
            [
              ['column', 'h2', 7],
              ['row', 'r2', 8],
              ['column', 'h4', 9],
            ] as const
          ).flatMap(([id, value, size]) => {
            const key = name(p, id, value);
            return key ? [[key, size]] : [];
          });
          expect(said(p), `round ${round}: ${done.join(', ')}`).toEqual(Object.fromEntries(there));
        }
        // The text in the editor and the one in the document are the same, part for part. Where two
        // changed the rows and the columns at once, the editor fills up the rows that are short, and
        // the document is told with the next change.
        if (writers === 1) {
          const { p, v } = both[0];
          const held = yXmlFragmentToProseMirrorRootNode(p.fragment(PROJECT, 'body')!, bodySchema);
          expect(v.state.doc.toJSON(), done.join(', ')).toEqual(held.toJSON());
        }
      }
      both.forEach(({ v }) => v.destroy());
      views = [];
    }
  });
});
