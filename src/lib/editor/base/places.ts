/**
 * Places in the text as the pages know them (`api/pages.ts`), in an editor:
 * a word that was pressed on a page is found in the editor of its element
 * and selected there, and the place of the cursor is told to the pages. The
 * way to a text is walked as in the shared document (`project/model/spots.ts`),
 * so that both count alike.
 */

import type { Node } from 'prosemirror-model';
import { NodeSelection, TextSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import type { Spot, Step } from '$lib/api/pages';
import { quietly, SHOW, type ShowIn } from './ui.svelte';
import {
  at,
  into,
  longOf,
  name,
  texts,
  type Reading,
  type Standing,
} from '$lib/project/model/spots';

/** A node of the text of an editor, and where it begins there: before it, as a selection of it is. */
export interface Here {
  node: Node;
  pos: number;
}

const edited: Reading<Here> = {
  name: ({ node }) => node.type.name,
  said: ({ node }, what) => node.attrs[what] as unknown,
  within: ({ node, pos }) => {
    const out: Here[] = [];
    node.forEach((child, offset) => out.push({ node: child, pos: pos + 1 + offset }));
    return out;
  },
  letters: ({ node }) => node.text?.length ?? 0,
};

/** The whole text of an editor, whose content begins at nought. */
const whole = (doc: Node): Here => ({ node: doc, pos: -1 });

/** A place so far into a text, as a position of the editor. */
function position(text: Here, so: number, end = false): number {
  const { node, into: within } = into(edited, text, so, end);
  if (!node) return text.pos + 1;
  return node.pos + (node.node.isText ? within : within * node.node.nodeSize);
}

/** A paragraph of the text of an editor, as the pages know it. */
export interface ParagraphHere extends Here {
  steps: Step[];
}

/** The paragraphs of a text, each with the way to it, in their order. */
export function* paragraphsHere(doc: Node): Generator<ParagraphHere> {
  for (const { steps, node } of texts(edited, whole(doc)))
    if (node.node.type.name === 'paragraph') yield { ...node, steps };
}

/** Where each thing in a paragraph begins, in the editor, by how far into it that is as the pages count. */
export function placesIn(paragraph: Here): Map<number, number> {
  const out = new Map<number, number>();
  let so = 0;
  for (const child of edited.within(paragraph)) {
    if (!out.has(so)) out.set(so, child.pos);
    so += longOf(edited, child);
  }
  if (!out.has(so)) out.set(so, paragraph.pos + paragraph.node.nodeSize - 1);
  return out;
}

/** How far into a paragraph a position in it is, as the pages count. */
export function farInto(paragraph: Here, pos: number): number {
  let so = 0;
  for (const child of edited.within(paragraph)) {
    if (child.pos >= pos) break;
    const in_ = child.node.isText ? Math.min(pos - child.pos, child.node.nodeSize) : 1;
    so += Math.min(in_, longOf(edited, child));
  }
  return so;
}

/** What to select for the letters from one place in a text up to another. */
export interface Selected {
  from: number;
  to: number;
  /** It is one thing, which is selected whole: a picture, a citation. */
  thing: boolean;
  /** Within the note that begins there: the positions are then the note's own. */
  note?: number;
}

/**
 * Where some letters stand in the text of an editor; where the way leads no
 * longer anywhere, as after a change the pages do not know of yet, the
 * nearest over it.
 */
export function selectedAt(
  doc: Node,
  steps: readonly Step[],
  from: number,
  to: number,
): Selected | null {
  const root = whole(doc);
  // A note is opened from where it stands in its paragraph, also one that stands within another.
  const noted = steps.findIndex((s) => typeof s === 'object' && 'note' in s);
  const way = noted < 0 ? steps : steps.slice(0, noted + 1);
  for (let long = way.length; long > 0; long--) {
    const there = at(edited, root, way.slice(0, long));
    if (!there) continue;
    const exact = long === steps.length;
    const { pos, node } = there.node;
    if (!there.text) return { from: pos, to: pos + node.nodeSize, thing: true };
    const [a, b] = exact ? [from, Math.max(from, to)] : [0, 0];
    const begin = position(there.node, a);
    const end = b > a ? position(there.node, b, true) : begin;
    if (noted >= 0 && long === way.length)
      return { from: begin - pos - 1, to: end - pos - 1, thing: false, note: pos };
    const one = node.childCount && b - a === 1 ? doc.nodeAt(begin) : null;
    return {
      from: begin,
      to: end,
      thing: !!one && !one.isText && !one.type.spec.linebreak && one.isAtom,
    };
  }
  return null;
}

/** Selects letters in an editor, the cursor with them. Whether they were found. */
export function select(
  view: EditorView,
  steps: readonly Step[],
  from: number,
  to: number,
): boolean {
  const { doc } = view.state;
  const found = selectedAt(doc, steps, from, to);
  if (!found) return false;
  if (found.note !== undefined) {
    const pos = found.note;
    quietly(view, () => view.dispatch(view.state.tr.setSelection(NodeSelection.create(doc, pos))));
    const detail: ShowIn = { from: found.from, to: found.to, focus: true };
    view.nodeDOM(pos)?.dispatchEvent(new CustomEvent(SHOW, { detail }));
    return true;
  }
  const selection = found.thing
    ? NodeSelection.create(doc, found.from)
    : TextSelection.create(doc, found.from, found.to);
  quietly(view, () => view.dispatch(view.state.tr.setSelection(selection)));
  view.focus();
  return true;
}

/** The place of the cursor in an editor of a name or a text of an element, as the pages know it. */
export function spotAt(doc: Node, pos: number, part: 'title' | 'body'): Omit<Spot, 'element'> {
  const root = whole(doc);
  const holds = ({ node: { node, pos: begin } }: Standing<Here>) =>
    begin < pos && pos < begin + node.nodeSize;
  // Only the block that has the place is gone into, however long the text is.
  const near = (block: Here) => block.pos <= pos && pos <= block.pos + block.node.nodeSize;
  let found: Standing<Here> | null = null;
  for (const one of part === 'title' ? name(edited, root) : texts(edited, root, [], near)) {
    // What stands within another comes after it.
    if (holds(one)) found = one;
    else if (found && one.node.pos >= pos) break;
    // A thing that is selected stands right after the place.
    if (one.node.pos === pos) return { steps: one.steps, at: 0 };
  }
  if (!found) return { steps: part === 'title' ? ['name'] : [], at: 0 };
  return { steps: found.steps, at: farInto(found.node, pos) };
}
