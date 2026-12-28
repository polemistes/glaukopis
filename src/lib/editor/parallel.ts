/** Texts side by side: a block of two sides, each a text of its own, as an original and its translation. */

import type { Node } from 'prosemirror-model';
import {
  Plugin,
  TextSelection,
  type Command,
  type EditorState,
  type Transaction,
} from 'prosemirror-state';
import { t } from '$lib/i18n';
import { notify } from '$lib/ui/toast.svelte';
import { captionedNode } from './base/captions';
import { placeForBlock } from './base/commands';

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

/**
 * What stands where the two texts stood that all of what was selected is in, where a change has parted them: the editor puts
 * what cannot stand in one of them between two such pairs. Nothing where they are still the two.
 */
function partedBy(tr: Transaction, { doc, selection: { $from, $to } }: EditorState): Node[] | null {
  for (let d = $from.sharedDepth($to.pos); d > 0; d--) {
    if ($from.node(d).type.name !== 'parallel') continue;
    const [from, to] = [$from.before(d), tr.doc.content.size - doc.content.size + $from.after(d)];
    const all: Node[] = [];
    tr.doc.nodesBetween(from, to, (node) => {
      all.push(node);
      return false;
    });
    return all.length > 1 ? all : null;
  }
  return null;
}

/** That something cannot stand in one of two texts side by side: an image, an equation or a table, or else what was copied. */
function cannotStand(nodes: readonly Node[]): string {
  const all = nodes.flatMap((node) => (node.type.name === 'row' ? node.children : [node]));
  const of = all.map(captionedNode).find((thing) => thing);
  if (of === 'figure') return t('figures-cannot-stand');
  if (of === 'equation') return t('figures-equation-cannot-stand');
  return t(of === 'table' ? 'tables-cannot-stand' : 'editor-copied-cannot-stand');
}

/**
 * Keeps two texts side by side as they are where something is pasted into one of them that cannot stand there, and says so.
 * Nothing of it is put in then, not the words that it stands among either: they would be a part of what was copied.
 */
export const staysTwo = (): Plugin =>
  new Plugin({
    filterTransaction(tr, state) {
      if (!tr.docChanged || tr.getMeta('uiEvent') !== 'paste') return true;
      const parted = partedBy(tr, state);
      if (parted) notify(cannotStand(parted));
      return !parted;
    },
  });
