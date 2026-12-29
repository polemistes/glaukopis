/**
 * What stands before the points of lists in an editor, as the pages have it (`project/model/points.ts`): said on each
 * paragraph (`data-sign`), or that a point has a box to tick (`data-box`), and the style sheet draws it (app.css), as
 * in a text drawn without an editor. A number is given by hand in the mark of the
 * line: by `7. ` typed at the start of a paragraph, or in a list brought in
 * from a file that goes on past paragraphs of text. And a numbered list is made to begin again at a point by hand (`new`).
 */

import type { Node } from 'prosemirror-model';
import { Plugin, PluginKey, type Command, type EditorState } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import type { ShownKind } from '$lib/api/design';
import type { Step } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import type { BasedKind } from '$lib/project/model/families';
import { paragraphsOf } from '$lib/project/model/numberings';
import { PointsCounted, signOf, type PointLike } from '$lib/project/model/points';
import { withinLines } from './base/changes';

/** The number that the mark of its first line gives a paragraph; empty where it gives none. */
function givenNumber(paragraph: Node): string {
  const mark = paragraph.firstChild;
  return mark?.type.name === 'linemark' ? String(mark.attrs.number ?? '') : '';
}

/** As much of what stands in a text as the numbers of its points go by; nothing of what is no paragraph. */
const pointLike = (node: Node): PointLike | null => {
  const { kind, indent, new: isNew } = node.attrs;
  return node.type.name === 'paragraph'
    ? { kind, indent, isNew: !!isNew, given: givenNumber(node) }
    : null;
};

type Kinds = Readonly<Record<string, ShownKind>> | undefined;

function drawn(doc: Node, own: readonly BasedKind[], kinds: Kinds): DecorationSet {
  const list: Decoration[] = [];
  /** Counts what stands in the text itself, in a cell, or on one side of two, each by itself. */
  const within = (text: Node, from: number) => {
    const points = new PointsCounted(own);
    text.forEach((node, offset) => {
      const at = from + offset;
      const like = pointLike(node);
      if (!like) {
        points.other();
        if (!node.isLeaf) within(node, at + 1);
        return;
      }
      const point = points.next(like);
      if (!point) return;
      const said: Record<string, string> =
        point.sort === 'tick' ? { 'data-box': '' } : { 'data-sign': signOf(point, kinds) };
      list.push(Decoration.node(at, at + node.nodeSize, said));
    });
  };
  within(doc, 0);
  return DecorationSet.create(doc, list);
}

export const pointsKey = new PluginKey<DecorationSet>('point-numbers');

/** `own` are the kinds that the document has beside those of the catalogue, and `kinds` how its design has all of them. */
export function pointNumbers(
  own: () => readonly BasedKind[] = () => [],
  kinds: () => Kinds = () => undefined,
): Plugin<DecorationSet> {
  return new Plugin<DecorationSet>({
    key: pointsKey,
    state: {
      init: (_, state) => drawn(state.doc, own(), kinds()),
      // Text written in a line gives no point another number: what was drawn moves with it.
      apply: (tr, before) => {
        if (tr.getMeta(pointsKey)) return drawn(tr.doc, own(), kinds());
        if (!tr.docChanged) return before;
        return withinLines(tr)?.onlyText
          ? before.map(tr.mapping, tr.doc)
          : drawn(tr.doc, own(), kinds());
      },
    },
    props: {
      decorations(state) {
        return this.getState(state);
      },
    },
  });
}

/** Whether a numbered list begins again at a point of it, and whether it can: where it is the first, there is nothing to begin again. */
export interface BeginsAgain {
  on: boolean;
  can: boolean;
}

/** The same of the last of what stands in a text, a cell, or one of two texts side by side; nothing where that is no point of a numbered list. */
function atLast(all: readonly (PointLike | null)[], own: readonly BasedKind[]): BeginsAgain | null {
  const points = new PointsCounted(own);
  for (const one of all.slice(0, -1))
    if (one) points.next(one);
    else points.other();
  const last = all.at(-1);
  const point = last && points.next({ ...last, isNew: false, given: '' });
  return point?.sort === 'number' ? { on: last!.isNew, can: point.n > 1 } : null;
}

/** The same of the point that the cursor is in. */
export function beginsAgainAt(
  state: EditorState,
  own: readonly BasedKind[] = [],
): BeginsAgain | null {
  const { $head } = state.selection;
  if ($head.parent.type.name !== 'paragraph') return null;
  const all = $head.node(-1).content.content.slice(0, $head.index(-1) + 1);
  return atLast(all.map(pointLike), own);
}

/** The same of a paragraph of a text that is drawn without an editor, by the way to it. */
export function beginsAgainIn(
  blocks: readonly Block[],
  steps: readonly Step[],
  own: readonly BasedKind[] = [],
): BeginsAgain | null {
  const placeOf = (way: readonly Step[]) => [JSON.stringify(way.slice(0, -1)), way.at(-1)] as const;
  const [holder, here] = placeOf(steps);
  const all: (PointLike | null)[] = [];
  let next = 0;
  for (const { p, steps: way } of paragraphsOf(blocks)) {
    const [other, step] = placeOf(way);
    if (other !== holder || typeof step !== 'object' || !('block' in step)) continue;
    // Something that is no paragraph stands between.
    if (step.block !== next) all.push(null);
    all.push({ kind: p.name, indent: p.indent, isNew: !!p.new, given: '' });
    next = step.block + 1;
    if (JSON.stringify(step) === JSON.stringify(here)) return atLast(all, own);
  }
  return null;
}

/** Has a numbered list begin again at the point that the cursor is in, counted from 1 there, or go on from the one before. */
export function beginListAgain(on: boolean, own: readonly BasedKind[] = []): Command {
  return (state, dispatch) => {
    const now = beginsAgainAt(state, own);
    if (!now || (on && !now.can)) return false;
    if (dispatch && on !== now.on)
      dispatch(state.tr.setNodeAttribute(state.selection.$head.before(), 'new', on || null));
    return true;
  };
}
