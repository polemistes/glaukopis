/**
 * The marks of what stands among words and is none, as a field, a citation, a formula: bold, a kind of
 * words, a colour behind it, as words have them. The shared document keeps marks of words alone, and of what is
 * no text only what it says, so these say their marks themselves (`marks`,
 * `project/model/schema.ts`). In an editor they have them as words do, for the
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

/** What stands in a line, is no words, and has marks as they do. */
const SAY_MARKS: readonly string[] = [FIELD, 'crossref', 'citation', 'math', 'place'];

const saysMarks = (node: Node) => SAY_MARKS.includes(node.type.name);

/** Whether a node has marks that are kept: words, and what says its marks itself. */
export const keepsMarks = (node: Node): boolean => node.isText || saysMarks(node);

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

/** How many of some nodes stand in one: known of a node once it has been asked, since a text that is changed keeps the others. */
function counting(is: (leaf: Node) => boolean): (node: Node) => number {
  const held = new WeakMap<Node, number>();
  return function count(node) {
    if (node.isLeaf) return is(node) ? 1 : 0;
    let n = held.get(node);
    if (n === undefined) {
      n = 0;
      for (let i = 0; i < node.childCount; i++) n += count(node.child(i));
      held.set(node, n);
    }
    return n;
  };
}

/** How many fields stand in a node. */
export const fieldsIn = counting((leaf) => leaf.type.name === FIELD);
/** How many numbers at places, notes and all: a text that has none is told at once. */
export const placesHeld = counting((leaf) => leaf.type.name === 'place');
/** How many that say their marks themselves. */
const saidIn = counting(saysMarks);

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

/** A text made of what the shared document holds, by no editor, with its fields, its citations and the like marked as they say. */
export function fieldsMarked(node: Node): Node {
  if (!saidIn(node)) return node;
  if (saysMarks(node)) return node.mark(marksOf(node.attrs.marks, node.type.schema));
  const children: Node[] = [];
  node.forEach((child) => children.push(fieldsMarked(child)));
  return node.copy(Fragment.from(children));
}

/** The other way: a text read by no editor, to be put into the shared document, with each of those saying the marks that it has. */
export function marksHeld(node: Node): Node {
  if (!saidIn(node)) return node;
  if (saysMarks(node))
    return node.type.create({ ...node.attrs, marks: marksSaid(node.marks) }, null, node.marks);
  return node.copy(Fragment.from(node.children.map(marksHeld)));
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

/** Holds what each field, citation and the like says of its marks and the marks it has alike, in the part of the text that was changed. */
export function fieldMarks(): Plugin {
  return new Plugin({
    appendTransaction(transactions, _before, state) {
      if (!transactions.some((tr) => tr.docChanged) || !saidIn(state.doc)) return null;
      const shared = transactions.some((tr) => tr.getMeta(ySyncPluginKey));
      const { selection, schema } = state;
      let tr: Transaction | null = null;
      for (const [from, to] of [...changedRanges(transactions), ...markedRanges(transactions)])
        state.doc.nodesBetween(from, Math.min(to, state.doc.content.size), (node, pos) => {
          if (!saysMarks(node)) return saidIn(node) > 0;
          const said = marksOf(node.attrs.marks, schema);
          if (Mark.sameSet(said, node.marks)) return;
          tr ??= state.tr;
          if (shared) tr.setNodeMarkup(pos, undefined, node.attrs, said);
          else {
            const attrs = { ...node.attrs, marks: marksSaid(node.marks) };
            tr.setNodeMarkup(pos, undefined, attrs, node.marks);
          }
          // It is another node to the editor now: one that was selected stays so.
          if (selection instanceof NodeSelection && selection.from === pos)
            tr.setSelection(NodeSelection.create(tr.doc, pos));
        });
      return tr;
    },
  });
}
