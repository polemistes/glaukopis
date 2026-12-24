/**
 * What a paragraph of a kind begins with, as *Theorem 3.*, which the document says at the kind
 * (`document/kinds-said.ts`): a paragraph that is given the kind gets it at its start, and loses it when it is
 * given another, unless it was changed. From then on it is text as any other: a paragraph that Enter makes of
 * one gets none, and gets it when it is given the kind, though it is of that already.
 */

import { Fragment, type Node } from 'prosemirror-model';
import type { EditorState, Transaction } from 'prosemirror-state';
import { beginningNodes, kindBeginsIn } from './captions';
import { marksSaid } from './field-marks';

/** What a node is, whatever it is known by to what refers to it. */
const same = (a: Node, b: Node): boolean => {
  if (a.type !== b.type || a.text !== b.text) return false;
  if (JSON.stringify(marksSaid(a.marks)) !== JSON.stringify(marksSaid(b.marks))) return false;
  return ['says', 'of', 'written'].every(
    (name) => (a.attrs[name] ?? null) === (b.attrs[name] ?? null),
  );
};

/** How far into a paragraph some words and fields go that it begins with, from `from`; nothing where it does not begin with them. */
function goesTo(paragraph: Node, from: number, begun: readonly Node[]): number | null {
  const size = Fragment.fromArray([...begun]).size;
  const end = from + size;
  if (!size || paragraph.content.size < end) return null;
  const there = paragraph.slice(from, end).content;
  if (there.childCount !== begun.length || !begun.every((node, i) => same(node, there.child(i))))
    return null;
  return end;
}

/**
 * Has a paragraph begin as those of the kind `now` do, and no longer as those of `was`, as part of what gives
 * it the kind. A count that words refer to stays the same count where the one takes the place of the other,
 * and else stays as it is with the words about it.
 */
export function beginAs(
  state: EditorState,
  tr: Transaction,
  pos: number,
  was: string,
  now: string,
) {
  const { schema } = state;
  const nodesOf = (kind: string) => beginningNodes(schema, kindBeginsIn(state, kind));
  const [before, after] = [was === now ? [] : nodesOf(was), nodesOf(now)];
  if (!before.length && !after.length) return;
  const paragraph = tr.doc.nodeAt(pos);
  if (!paragraph?.isTextblock) return;
  // After the mark of its line.
  const from = paragraph.firstChild?.type.name === 'linemark' ? 1 : 0;
  // Also where only the room at the end of it was taken away.
  const last = before.at(-1);
  const bare = last?.isText && !last.text!.trim() ? before.slice(0, -1) : before;
  const to = goesTo(paragraph, from, before) ?? goesTo(paragraph, from, bare);
  const ids: string[] = [];
  if (to !== null)
    paragraph.nodesBetween(from, to, (node) => {
      if (node.attrs.id) ids.push(String(node.attrs.id));
    });
  const begins = after.map((node) =>
    node.attrs.says === 'count' && ids.length
      ? node.type.create({ ...node.attrs, id: ids.shift() }, undefined, node.marks)
      : node,
  );
  if (ids.length) return;
  if (to === null && goesTo(paragraph, from, after) !== null) return;
  const start = pos + 1 + from;
  if (to !== null) tr.delete(start, start + to - from);
  if (begins.length) tr.insert(start, begins);
}
