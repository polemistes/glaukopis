/**
 * What stands before the points of lists in an editor, as the pages have it (`project/model/points.ts`): said on each
 * paragraph (`data-sign`), or that a point has a box to tick (`data-box`), and the style sheet draws it (app.css), as
 * in a text drawn without an editor. A number is given by hand in the mark of the
 * line: by `7. ` typed at the start of a paragraph, or in a list brought in
 * from a file that goes on past paragraphs of text.
 */

import type { Node } from 'prosemirror-model';
import { Plugin, PluginKey } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import type { ShownKind } from '$lib/api/design';
import type { BasedKind } from '$lib/project/model/families';
import { PointsCounted, signOf } from '$lib/project/model/points';
import { withinLines } from './base/changes';

/** The number that the mark of its first line gives a paragraph; empty where it gives none. */
function givenNumber(paragraph: Node): string {
  const mark = paragraph.firstChild;
  return mark?.type.name === 'linemark' ? String(mark.attrs.number ?? '') : '';
}

type Kinds = Readonly<Record<string, ShownKind>> | undefined;

function drawn(doc: Node, own: readonly BasedKind[], kinds: Kinds): DecorationSet {
  const list: Decoration[] = [];
  /** Counts what stands in the text itself, in a cell, or on one side of two, each by itself. */
  const within = (text: Node, from: number) => {
    const points = new PointsCounted(own);
    text.forEach((node, offset) => {
      const at = from + offset;
      if (node.type.name !== 'paragraph') {
        points.other();
        if (!node.isLeaf) within(node, at + 1);
        return;
      }
      const { kind, indent, new: isNew } = node.attrs;
      const point = points.next({ kind, indent, isNew: !!isNew, given: givenNumber(node) });
      if (!point) return;
      const said: Record<string, string> =
        point.sort === 'todo' ? { 'data-box': '' } : { 'data-sign': signOf(point, kinds) };
      list.push(Decoration.node(at, at + node.nodeSize, said));
    });
  };
  within(doc, 0);
  return DecorationSet.create(doc, list);
}

export const pointsKey = new PluginKey<DecorationSet>('point-numbers');

/** `own` are the kinds of paragraph of the writer's own, and `kinds` how the design of the document has all of them. */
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
