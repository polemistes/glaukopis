/**
 * The words beside a line in the margin, across from the numbers: a note of the metre, or anything else. They are a thing of
 * their own and no number, and any line can have them. They stand in the mark of the line (`margin`), and are drawn as a widget at
 * its start; on which side, what the text stands in says (`data-annotations`).
 */

import type { Node } from 'prosemirror-model';
import { Plugin, PluginKey, type Command, type EditorState } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import { withinLines } from './base/changes';
import { cursorLine } from './base/keys';
import { linesOfNode, markLine } from './base/shape';

const key = new PluginKey<DecorationSet>('annotations');

const saidIn = (mark: Node | null | undefined): string =>
  typeof mark?.attrs.margin === 'string' ? mark.attrs.margin.trim() : '';

function drawn(words: string): () => HTMLElement {
  return () => {
    const el = document.createElement('span');
    el.className = 'line-margin';
    el.textContent = words;
    el.title = words;
    return el;
  };
}

function all(doc: Node): DecorationSet {
  const list: Decoration[] = [];
  doc.descendants((node, pos) => {
    if (node.type.name !== 'paragraph') return !node.isTextblock;
    let holds = false;
    node.forEach((child) => (holds ||= child.type.name === 'linemark' && !!saidIn(child)));
    if (!holds) return false;
    for (const line of linesOfNode(node, pos)) {
      const words = saidIn(line.mark);
      if (words)
        list.push(
          Decoration.widget(line.start, drawn(words), {
            side: -2,
            key: `line-margin:${words}`,
            ignoreSelection: true,
          }),
        );
    }
    list.push(Decoration.node(pos, pos + node.nodeSize, { 'data-margins': '' }));
    return false;
  });
  return DecorationSet.create(doc, list);
}

/** Draws them. Only a change that does more than write within lines can change them: with any other they move with the text. */
export function annotations(): Plugin<DecorationSet> {
  return new Plugin<DecorationSet>({
    key,
    state: {
      init: (_, state) => all(state.doc),
      apply: (tr, before) => {
        if (!tr.docChanged) return before;
        return withinLines(tr)?.onlyText ? before.map(tr.mapping, tr.doc) : all(tr.doc);
      },
    },
    props: { decorations: (state) => key.getState(state) },
  });
}

/** What *Annotation* asks about. */
export interface AnnotationAsked {
  /** The words beside the line the cursor is in. */
  said: string;
  /** The words of the line, to tell which it is. */
  words: string;
}

export function annotationAsked(state: EditorState): AnnotationAsked | null {
  const found = cursorLine(state);
  if (!found) return null;
  const { mark, start, end } = found.line;
  const words = state.doc.textBetween(start, end, ' ', (leaf) =>
    leaf.type.name === 'linemark' ? '' : ' ',
  );
  return { said: saidIn(mark), words };
}

/** Puts words beside the line the cursor is in; with none, takes them away. */
export function annotateLine(words: string): Command {
  return (state, dispatch) => {
    const found = cursorLine(state);
    if (!found) return false;
    if (dispatch) {
      const tr = state.tr;
      markLine(tr, found.line, { margin: words.trim() || null });
      if (tr.docChanged) dispatch(tr);
    }
    return true;
  };
}
