/**
 * The two spaces that are more than a space. The hard space is one at which a
 * line does not break, the character U+00A0; the tab leads to the next tab stop
 * of its paragraph on the pages. Each is the character itself, and nothing more
 * is kept of it: it goes into every document as it is, the Org form holds it as
 * it is, search takes it for a space, and one that comes in by pasting is one.
 * The editor marks each, so that the style sheet can show it with the marks of
 * whitespace (`app.css`); a text drawn without an editor is marked alike by
 * `blocksHtml`. They are found once when a text is opened, and then only where a
 * change touched it, so that a keystroke does not go through the whole text.
 */

import type { Node } from 'prosemirror-model';
import { Plugin, PluginKey, type Command } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import { changedRanges } from './base/changes';
import { inParagraph } from './base/in-paragraph';

/** The hard space, a space at which a line does not break. */
export const HARD_SPACE = '\u00a0';
/** The tab, which leads to the next tab stop. */
export const TAB = '\t';

/** By which class the style sheet knows each. */
const CLASSES: Readonly<Record<string, string>> = {
  [HARD_SPACE]: 'hard-space',
  [TAB]: 'tab-space',
};

/** Writes one of them where the cursor is, in the place of what is selected. */
const insert = (space: string): Command =>
  inParagraph((state, dispatch) => {
    if (!state.selection.$from.parent.inlineContent) return false;
    if (dispatch) dispatch(state.tr.insertText(space).scrollIntoView());
    return true;
  });

export const insertHardSpace = insert(HARD_SPACE);
export const insertTab = insert(TAB);

/** The marks of the hard spaces and the tabs between two places of a text. */
export function spacesIn(doc: Node, from: number, to: number): Decoration[] {
  const out: Decoration[] = [];
  doc.nodesBetween(from, to, (node, pos) => {
    if (!node.isText) return true;
    for (const { 0: space, index } of (node.text ?? '').matchAll(/[\u00a0\t]/g)) {
      const at = pos + index;
      if (at >= from && at < to)
        out.push(Decoration.inline(at, at + 1, { class: CLASSES[space] }, { space }));
    }
    return false;
  });
  return out;
}

/** From the start of the textblock a place is in to its end; the place itself outside one. */
function blockAround(doc: Node, at: number, side: -1 | 1): number {
  const $at = doc.resolve(Math.max(0, Math.min(at, doc.content.size)));
  if (!$at.parent.isTextblock) return $at.pos;
  return side < 0 ? $at.start() : $at.end();
}

const spacesKey = new PluginKey<DecorationSet>('spaces');

/** Marks every hard space and tab of a text: see the top of this file. */
export function spaces(): Plugin {
  return new Plugin<DecorationSet>({
    key: spacesKey,
    state: {
      init: (_config, state) =>
        DecorationSet.create(state.doc, spacesIn(state.doc, 0, state.doc.content.size)),
      apply(tr, set) {
        if (!tr.docChanged) return set;
        let next = set.map(tr.mapping, tr.doc);
        // Within the paragraphs that were written in, they are found anew.
        for (const [a, b] of changedRanges([tr])) {
          const from = blockAround(tr.doc, a, -1);
          const to = blockAround(tr.doc, b, 1);
          next = next.remove(next.find(from, to)).add(tr.doc, spacesIn(tr.doc, from, to));
        }
        return next;
      },
    },
    props: {
      decorations: (state) => spacesKey.getState(state),
    },
  });
}
