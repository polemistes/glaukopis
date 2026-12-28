/**
 * Texts side by side: a block of two sides, each a text of its own, as an original and its translation. And what neither they
 * nor a table are parted by.
 */

import type { Node, ResolvedPos, Slice } from 'prosemirror-model';
import {
  Plugin,
  TextSelection,
  type Command,
  type EditorState,
  type Transaction,
} from 'prosemirror-state';
import { dropPoint } from 'prosemirror-transform';
import { t } from '$lib/i18n';
import { notify } from '$lib/ui/toast.svelte';
import { captionedNode } from './base/captions';
import { placeForBlock } from './base/commands';
import { draggedIn } from './base/dragged';

/** The side of a parallel text the cursor is in. */
function sideAt(
  state: EditorState,
): { parallel: Node; pos: number; side: number; depth: number } | null {
  const { $from } = state.selection;
  for (let d = $from.depth; d > 0; d--) {
    if (
      $from.node(d).type.name === 'parallel_side' &&
      $from.node(d - 1)?.type.name === 'parallel'
    ) {
      return {
        parallel: $from.node(d - 1),
        pos: $from.before(d - 1),
        side: $from.index(d - 1),
        depth: d,
      };
    }
  }
  return null;
}

/** Whether the cursor is in one of two texts side by side. */
export const inParallel = (state: EditorState): boolean => sideAt(state) !== null;

/** Two texts side by side where the cursor is, each a paragraph to begin with: in place of an empty paragraph, as all that stands by itself. */
export const insertParallel: Command = (state, dispatch) => {
  const { parallel, parallel_side, paragraph } = state.schema.nodes;
  if (!parallel || !parallel_side || !paragraph) return false;
  if (sideAt(state)) return false;
  const at = placeForBlock(state, parallel);
  if (!at) return false;
  if (dispatch) {
    const side = () => parallel_side.create(null, paragraph.create());
    const made = parallel.create(null, [side(), side()]);
    const tr = state.tr.replaceWith(at.from, at.to, made);
    tr.setSelection(TextSelection.near(tr.doc.resolve(at.from + 3)));
    dispatch(tr.scrollIntoView());
  }
  return true;
};

/** Backspace in two sides that are both empty takes the block away. */
export const backOutOfParallel: Command = (state, dispatch) => {
  const at = sideAt(state);
  if (!at || !state.selection.empty) return false;
  const empty = (side: Node) => side.childCount === 1 && side.firstChild!.content.size === 0;
  if (!empty(at.parallel.child(0)) || !empty(at.parallel.child(1))) return false;
  if (dispatch) {
    const { paragraph } = state.schema.nodes;
    const tr = state.tr.replaceWith(at.pos, at.pos + at.parallel.nodeSize, paragraph.create());
    tr.setSelection(TextSelection.near(tr.doc.resolve(at.pos + 1)));
    dispatch(tr.scrollIntoView());
  }
  return true;
};

/** Tab in the left side goes to the right; Shift+Tab back. */
export function acrossParallel(back: boolean): Command {
  return (state, dispatch) => {
    const at = sideAt(state);
    if (!at) return false;
    const target = back ? 0 : 1;
    if (at.side === target) return false;
    if (dispatch) {
      const sidePos = at.pos + 1 + (target === 1 ? at.parallel.child(0).nodeSize : 0);
      dispatch(
        state.tr.setSelection(TextSelection.near(state.doc.resolve(sidePos + 1))).scrollIntoView(),
      );
    }
    return true;
  };
}

/** What came between, where a change has parted a table or two texts side by side, and whether it was a table. */
interface Parted {
  by: Node[];
  isTable: boolean;
}

/**
 * Whether a change has parted the table, or the two texts side by side, that all from one place in a text to another is in:
 * the editor puts what cannot stand in a cell or in one of the two between two such tables or pairs. Nothing where it is whole.
 */
function partedBy(tr: Transaction, $from: ResolvedPos, $to = $from): Parted | null {
  for (let d = $from.sharedDepth($to.pos); d > 0; d--) {
    const [whole, over] = [$from.node(d).type, $from.node(d - 1).type];
    const isTable = whole.name === 'tabular';
    if (!isTable && whole.name !== 'parallel') continue;
    const more = tr.doc.content.size - $from.doc.content.size;
    const all = tr.doc.slice($from.before(d), $from.after(d) + more).content.content;
    if (all.length < 2) return null;
    // What stands beside images is parted with the row that they stand in, where that cannot hold what came either.
    const isRest = ({ type }: Node) => type === whole || (d > 1 && type === over);
    return { by: all.slice(Number(isRest(all[0])), isRest(all.at(-1)!) ? -1 : undefined), isTable };
  }
  return null;
}

/** The same of what is dropped somewhere, tried as the editor does it. */
function partedByDrop({ doc, tr }: EditorState, pos: number, slice: Slice): Parted | null {
  const at = dropPoint(doc, pos, slice) ?? pos;
  const { content, openStart, openEnd } = slice;
  if (openStart || openEnd || content.childCount !== 1) tr.replaceRange(at, at, slice);
  else tr.replaceRangeWith(at, at, content.firstChild!);
  return partedBy(tr, doc.resolve(at));
}

/** That something cannot stand in a cell or in one of two texts side by side: an equation, a table or an image, or else by `other`. */
function cannotStand({ by, isTable }: Parted, other: string): string {
  const all = by.flatMap((node) => (node.type.name === 'row' ? node.children : [node]));
  // An image can stand in a cell, but not beside another.
  const of = all.map(captionedNode).find((thing) => thing && !(isTable && thing === 'figure'));
  if (of === 'figure') return t('figures-cannot-stand');
  if (of === 'equation') return t('figures-equation-cannot-stand');
  return of === 'table' ? t('tables-cannot-stand') : other;
}

/**
 * Keeps a table, and two texts side by side, as they are where something is pasted or dropped into a cell or one of the two
 * that cannot stand there, and says so. Nothing of it is put in then, not the words that it stands among either: they would be
 * a part of what was copied. What is dragged stays where it stood, since this is asked before that is taken out
 * (`base/dragged.ts`).
 */
export const staysWhole = (): Plugin =>
  new Plugin({
    filterTransaction(tr, { selection: { $from, $to } }) {
      if (!tr.docChanged || tr.getMeta('uiEvent') !== 'paste') return true;
      const parted = partedBy(tr, $from, $to);
      if (parted) notify(cannotStand(parted, t('editor-copied-cannot-stand')));
      return !parted;
    },
    props: {
      handleDrop(view, event, slice) {
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        const held = draggedIn(view);
        // Words dropped on themselves stay where they are.
        if (at === undefined || (held && at >= held.from && at <= held.to)) return false;
        const parted = partedByDrop(view.state, at, slice);
        if (parted) notify(cannotStand(parted, t('editor-dragged-cannot-stand')));
        return !!parted;
      },
    },
  });
