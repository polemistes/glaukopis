/**
 * The marks of a field: bold, a kind of words, a colour behind it, as words
 * have them. The shared document keeps marks of words alone, and of what is
 * no text only what it says, so a field says its marks itself (`marks`,
 * `project/model/schema.ts`). In an editor it has them as words do, for the
 * tools and for how it is seen. Here the two are held alike: what comes from
 * the shared document is marked as it says, and what is marked in the editor
 * is said.
 */

import { Fragment, Mark, type Node, type Schema } from 'prosemirror-model';
import { NodeSelection, Plugin, type Transaction } from 'prosemirror-state';
import { AddMarkStep, RemoveMarkStep } from 'prosemirror-transform';
import { ySyncPluginKey } from 'y-prosemirror';
import type { InlineText } from '$lib/api/text';
import { changedRanges } from './changes';

/** The name of a field in the schema. */
export const FIELD = 'field';

/** Marks as a field says them; nothing for none. */
export function marksSaid(marks: readonly Mark[]): InlineText['marks'] | null {
  if (!marks.length) return null;
  return Object.fromEntries(
    marks.map(({ type, attrs }) => [type.name, Object.keys(attrs).length ? { ...attrs } : true]),
  );
}

/** Marks as a field says them, or words outside an editor, of those there are. */
export function marksOf(said: unknown, schema: Schema): readonly Mark[] {
  let out: readonly Mark[] = Mark.none;
  if (!said || typeof said !== 'object') return out;
  for (const [name, held] of Object.entries(said)) {
    const type = schema.marks[name];
    if (!type) continue;
    try {
      out = type.create(held && typeof held === 'object' ? held : null).addToSet(out);
    } catch {
      // A mark that lacks what it needs is none.
    }
  }
  return out;
}

const held = new WeakMap<Node, number>();

/** How many fields stand in a node: known of a node once it has been asked, since a text that is changed keeps the others. */
export function fieldsIn(node: Node): number {
  if (node.isLeaf) return node.type.name === FIELD ? 1 : 0;
  let n = held.get(node);
  if (n === undefined) {
    n = 0;
    for (let i = 0; i < node.childCount; i++) n += fieldsIn(node.child(i));
    held.set(node, n);
  }
  return n;
}

/** Shows each field between two places of a text. What holds none is not gone into. */
export function eachField(
  doc: Node,
  from: number,
  to: number,
  show: (field: Node, pos: number) => void,
) {
  if (!fieldsIn(doc)) return;
  doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.name === FIELD) show(node, pos);
    return fieldsIn(node) > 0;
  });
}

/** A text made of what the shared document holds, by no editor, with its fields marked as they say. */
export function fieldsMarked(node: Node): Node {
  if (!fieldsIn(node)) return node;
  if (node.type.name === FIELD) return node.mark(marksOf(node.attrs.marks, node.type.schema));
  const children: Node[] = [];
  node.forEach((child) => children.push(fieldsMarked(child)));
  return node.copy(Fragment.from(children));
}

/** Where marks were given or taken away, in the text that some changes made: the changes of the letters do not say it. */
function markedRanges(transactions: readonly Transaction[]): [number, number][] {
  const out: [number, number][] = [];
  transactions.forEach((tr, n) => {
    tr.steps.forEach((step, i) => {
      if (!(step instanceof AddMarkStep || step instanceof RemoveMarkStep)) return;
      let [from, to] = [step.from, step.to];
      const after = [tr.mapping.slice(i + 1), ...transactions.slice(n + 1).map((t) => t.mapping)];
      for (const mapping of after) [from, to] = [mapping.map(from, -1), mapping.map(to, 1)];
      out.push([from, to]);
    });
  });
  return out;
}

/** Holds what each field says of its marks and the marks it has alike, in the part of the text that was changed. */
export function fieldMarks(): Plugin {
  return new Plugin({
    appendTransaction(transactions, _before, state) {
      if (!transactions.some((tr) => tr.docChanged) || !fieldsIn(state.doc)) return null;
      const shared = transactions.some((tr) => tr.getMeta(ySyncPluginKey));
      const { selection, schema } = state;
      let tr: Transaction | null = null;
      for (const [from, to] of [...changedRanges(transactions), ...markedRanges(transactions)])
        eachField(state.doc, from, Math.min(to, state.doc.content.size), (field, pos) => {
          const said = marksOf(field.attrs.marks, schema);
          if (Mark.sameSet(said, field.marks)) return;
          tr ??= state.tr;
          if (shared) tr.setNodeMarkup(pos, undefined, field.attrs, said);
          else {
            const attrs = { ...field.attrs, marks: marksSaid(field.marks) };
            tr.setNodeMarkup(pos, undefined, attrs, field.marks);
          }
          // It is another field to the editor now: one that was selected stays so.
          if (selection instanceof NodeSelection && selection.from === pos)
            tr.setSelection(NodeSelection.create(tr.doc, pos));
        });
      return tr;
    },
  });
}
