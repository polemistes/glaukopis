/**
 * What a paragraph of a kind begins with, as *Theorem 3.*, which the document says at the kind
 * (`document/kinds-said.ts`), and of a caption for what it is a caption of (`document/captions.ts`): a paragraph that
 * is given the kind gets it at its start, and loses it when it is given another, unless it was changed. From then on
 * it is text as any other: a paragraph that Enter makes of one gets none, and gets it when it is given the kind,
 * though it is of that already.
 */

import { Fragment, type Node, type Schema } from 'prosemirror-model';
import type { EditorState, Transaction } from 'prosemirror-state';
import { beginningNodes, beginsAt, isCaptionKind, isNumbered } from './captions';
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
  // Words that stand beside each other and look alike are one, as they are in the paragraph.
  const all = Fragment.fromArray([...begun]);
  const end = from + all.size;
  if (!all.size || paragraph.content.size < end) return null;
  const there = paragraph.slice(from, end).content;
  if (there.childCount !== all.childCount) return null;
  if (!all.content.every((node, i) => same(node, there.child(i)))) return null;
  return end;
}

/** The same words and fields with a space to write on from, where they end in none, as the number of an equation. */
function spaced(schema: Schema, begun: readonly Node[]): Node[] {
  const last = begun.at(-1);
  return !last || (last.isText && /\s$/u.test(last.text!))
    ? [...begun]
    : [...begun, schema.text(' ')];
}

/**
 * Has a paragraph begin as those of the kind `now` do, and no longer as those of `was`, as part of what gives
 * it the kind. A count that words refer to stays the same count where the one takes the place of the other,
 * and else stays as it is with the words about it. A caption that has a number, or is of what has another with one, is
 * given none, as with *Add captions* (`document/captions.ts`).
 */
export function beginAs(
  state: EditorState,
  tr: Transaction,
  pos: number,
  was: string,
  now: string,
) {
  const { schema } = state;
  const nodesOf = (kind: string) => beginningNodes(schema, beginsAt(state, tr.doc, pos, kind));
  let after = nodesOf(now);
  // One that stays a caption, of a kind that says nothing of how it begins, stays as it is.
  const stays = !after.length && isCaptionKind(state, was) && isCaptionKind(state, now);
  const before = was === now || stays ? [] : nodesOf(was);
  if (!before.length && !after.length) return;
  const paragraph = tr.doc.nodeAt(pos);
  if (!paragraph?.isTextblock) return;
  // After the mark of its line.
  const from = paragraph.firstChild?.type.name === 'linemark' ? 1 : 0;
  // Also where only the room at the end of it was taken away.
  const last = before.at(-1);
  const bare = last?.isText && !last.text!.trim() ? before.slice(0, -1) : before;
  const to =
    goesTo(paragraph, from, spaced(schema, before)) ??
    goesTo(paragraph, from, before) ??
    goesTo(paragraph, from, bare);
  const written = paragraph.cut(to ?? from);
  if (isNumbered(state, tr.doc, pos, now, written)) after = [];
  const ids: string[] = [];
  if (to !== null)
    paragraph.nodesBetween(from, to, (node) => {
      if (node.attrs.id) ids.push(String(node.attrs.id));
    });
  const begins = (written.content.size ? spaced(schema, after) : after).map((node) =>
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
