/**
 * That the cells of a table are the same in the shared document as in the
 * editor, whatever is done to the table: what is said on the pages of one of
 * its columns, rows or cells is kept at those (`project/model/table-parts.ts`).
 */

import type { Node } from 'prosemirror-model';
import { Plugin, type EditorState, type Transaction } from 'prosemirror-state';
import { Mapping, ReplaceStep } from 'prosemirror-transform';
import { TableMap } from 'prosemirror-tables';
import { updateYFragment, ySyncPluginKey } from 'y-prosemirror';
import * as Y from 'yjs';

/** Of the binding of the editor to the document, what is asked here. */
interface Binding {
  doc: Y.Doc;
  type: Y.XmlFragment;
  /** What each part of the document is in the editor. */
  mapping: Map<unknown, unknown>;
  isOMark: Map<never, never>;
  _prosemirrorChanged(doc: Node): void;
}

type Mapped = Parameters<typeof updateYFragment>[3]['mapping'];

const elements = (part: Y.XmlFragment) => part.toArray() as Y.XmlElement[];

/**
 * Has a part of the document hold as many as it does in the editor, each at its
 * number there: what is new is put in, empty, where it stands, and what is gone
 * is taken out. `known` tells which of the document one in the editor is, which
 * cannot be said of one that was itself changed: those are taken in their order.
 */
function align(part: Y.XmlElement, now: Node, known: (node: Node) => Y.XmlElement | undefined) {
  const before = elements(part);
  const pairs = now.children.flatMap((node, to): [number, number][] => {
    const from = before.indexOf(known(node) as Y.XmlElement);
    return from < 0 ? [] : [[from, to]];
  });
  // Where they have come into another order, the binding does what it can.
  if (!pairs.length || pairs.some(([from], n) => n > 0 && from <= pairs[n - 1][0])) return;
  // From the last, so that the numbers of those before it hold.
  let [from, to] = [before.length, now.childCount];
  for (const [a, b] of [...pairs].reverse().concat([[-1, -1]])) {
    const [were, are] = [from - a - 1, to - b - 1];
    if (were > are) part.delete(a + 1 + are, were - are);
    else if (are > were)
      part.insert(
        a + 1 + were,
        now.children.slice(b + 1 + were, to).map((node) => new Y.XmlElement(node.type.name)),
      );
    [from, to] = [a, b];
  }
}

/** The table that the cursor is in or beside, in the editor and in the document, which has not been told of the change yet. */
function tableIn({ type }: Binding, { selection }: EditorState) {
  const { $from } = selection;
  let part: Y.XmlFragment = type;
  for (let depth = 0; depth < $from.depth; depth++) {
    const next: unknown = part.length > $from.index(depth) ? part.get($from.index(depth)) : null;
    if (!(next instanceof Y.XmlElement)) return null;
    part = next;
    const node = $from.node(depth + 1);
    if (node.type.name !== 'tabular') continue;
    const table = elements(next).find((child) => child.nodeName === 'table');
    if (next.nodeName !== 'tabular' || !table || node.lastChild?.type.name !== 'table') return null;
    return { tabular: next, whole: node, table, node: node.lastChild };
  }
  return null;
}

/**
 * Which rows and cells were put in and taken out, told to the document before
 * the binding compares the two. The binding goes by what a cell holds: of two
 * that hold the same, as two that are empty, it takes the one for the other, and
 * a column put in before another would in some rows be the old one.
 */
function alignTable(binding: Binding, state: EditorState) {
  const found = tableIn(binding, state);
  if (!found || binding.mapping.get(found.table) === found.node) return;
  const { table, node, tabular, whole } = found;
  const { mapping } = binding;
  let changed = table.length !== node.childCount;
  if (changed) {
    const rows = new Map<unknown, Y.XmlElement>();
    for (const row of elements(table))
      for (const part of [row, ...elements(row)]) rows.set(mapping.get(part), row);
    align(
      table,
      node,
      (row) => rows.get(row) ?? row.children.map((cell) => rows.get(cell)).find((of) => !!of),
    );
  }
  for (const [n, row] of elements(table).entries()) {
    const now = node.maybeChild(n);
    if (!now || !row.length || row.length === now.childCount) continue;
    const cells = new Map<unknown, Y.XmlElement>();
    for (const cell of elements(row)) cells.set(mapping.get(cell), cell);
    align(row, now, (cell) => cells.get(cell));
    changed = true;
  }
  if (!changed) return;
  // The rest of the change is told here as well. The binding looks no further into what holds the
  // same, and would go on with the rows as they were.
  const { doc, isOMark } = binding;
  updateYFragment(doc, table, node, { mapping: mapping as Mapped, isOMark });
  updateYFragment(doc, tabular, whole, { mapping: mapping as Mapped, isOMark });
}

/** Whether a change puts cells into a table. */
const putsCells = (tr: Transaction) =>
  tr.steps.some(
    (step) =>
      step instanceof ReplaceStep &&
      (step.slice.content.firstChild?.type.spec.tableRole as string | undefined)?.endsWith('cell'),
  );

/** The table that something in a change was put into, as it was and as it is now. */
function tableOf(tr: Transaction, before: EditorState, after: EditorState, since: Mapping) {
  const n = tr.steps.findIndex((step) => step instanceof ReplaceStep);
  if (n < 0) return null;
  const from = tr.mapping
    .slice(0, n)
    .invert()
    .map((tr.steps[n] as ReplaceStep).from);
  const $at = before.doc.resolve(from);
  for (let depth = $at.depth; depth > 0; depth--) {
    if ($at.node(depth).type.name !== 'table') continue;
    const at = since.map($at.before(depth));
    const table = after.doc.nodeAt(at);
    return table?.type.name === 'table' ? { was: $at.node(depth), table, at } : null;
  }
  return null;
}

/** A cell that others were pasted over is the same cell, and keeps what it is found by. */
function keepsMarks(
  trs: readonly Transaction[],
  before: EditorState,
  after: EditorState,
): Transaction | null {
  const tr = trs.find((one) => putsCells(one) && !one.getMeta(ySyncPluginKey));
  if (!tr) return null;
  const found = tableOf(tr, before, after, new Mapping(trs.flatMap((one) => one.mapping.maps)));
  if (!found) return null;
  const { was, table, at } = found;
  const marks = new Set<unknown>();
  table.descendants((node) => {
    if (node.attrs.part) marks.add(node.attrs.part);
    return node.type.name === 'table_row';
  });
  const [old, now] = [TableMap.get(was), TableMap.get(table)];
  // Where the table is smaller, they were taken out.
  if (now.width < old.width || now.height < old.height) return null;
  const out = after.tr;
  for (const pos of new Set(old.map)) {
    const { part } = was.nodeAt(pos)!.attrs;
    if (!part || marks.has(part)) continue;
    const { top, left } = old.findCell(pos);
    const there = now.map[top * now.width + left];
    const cell = table.nodeAt(there);
    const begins = now.findCell(there);
    if (!cell || cell.attrs.part || begins.top !== top || begins.left !== left) continue;
    out.setNodeMarkup(at + 1 + there, undefined, { ...cell.attrs, part });
  }
  return out.docChanged ? out : null;
}

export const sameCells = () =>
  new Plugin({
    appendTransaction: keepsMarks,
    view(view) {
      const binding = (ySyncPluginKey.getState(view.state) as { binding?: Binding } | undefined)
        ?.binding;
      if (!binding) return {};
      const told = binding._prosemirrorChanged;
      binding._prosemirrorChanged = function (doc) {
        if (doc === view.state.doc) alignTable(binding, view.state);
        told.call(this, doc);
      };
      return { destroy: () => (binding._prosemirrorChanged = told) };
    },
  });
