/**
 * The numbers of the points of numbered lists in an editor, as the document
 * has them (`project/model/points.ts`). Each is said on its paragraph
 * (`data-number`), and the style sheet puts it before that (app.css), as in a
 * text drawn without an editor. A number is given by hand in the mark of the
 * line: by `7. ` typed at the start of a paragraph, or in a list brought in
 * from a file that goes on past paragraphs of text.
 */

import type { Node } from 'prosemirror-model';
import { Plugin } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import type { BasedKind } from '$lib/project/model/families';
import { PointsCounted } from '$lib/project/model/points';
import { withinLines } from './base/changes';

/** The number that the mark of its first line gives a paragraph; empty where it gives none. */
function givenNumber(paragraph: Node): string {
  const mark = paragraph.firstChild;
  return mark?.type.name === 'linemark' ? String(mark.attrs.number ?? '') : '';
}

function drawn(doc: Node, own: readonly BasedKind[]): DecorationSet {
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
      const number = points.next({ kind, indent, isNew: !!isNew, given: givenNumber(node) });
      if (number) list.push(Decoration.node(at, at + node.nodeSize, { 'data-number': number }));
    });
  };
  within(doc, 0);
  return DecorationSet.create(doc, list);
}

export function pointNumbers(own: () => readonly BasedKind[] = () => []): Plugin<DecorationSet> {
  return new Plugin<DecorationSet>({
    state: {
      init: (_, state) => drawn(state.doc, own()),
      // Text written in a line gives no point another number: what was drawn moves with it.
      apply: (tr, before) =>
        !tr.docChanged
          ? before
          : withinLines(tr)?.onlyText
            ? before.map(tr.mapping, tr.doc)
            : drawn(tr.doc, own()),
    },
    props: {
      decorations(state) {
        return this.getState(state);
      },
    },
  });
}
