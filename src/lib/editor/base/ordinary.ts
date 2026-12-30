/**
 * The ordinary kind of the document that a text is of, for the commands that make a paragraph: one that nobody says a kind of is of
 * that. The schema has one kind for all documents where nothing is said (`ordinaryKind`), and here it is asked of the kinds that
 * the document has.
 */

import type { Fragment, Node } from 'prosemirror-model';
import { Plugin, PluginKey, type EditorState } from 'prosemirror-state';
import { ySyncPluginKey } from 'y-prosemirror';
import { ordinaryIn, ordinaryKind, type BasedKind } from '$lib/project/model/families';

const key = new PluginKey('ordinary');

/** The ordinary kind of the document that a text is of. */
export const ordinaryOf = (state: EditorState): string =>
  ordinaryIn((key.get(state)?.spec.own as (() => readonly BasedKind[]) | undefined)?.() ?? []);

/** A paragraph of the ordinary kind, empty where nothing is given. */
export const newParagraph = (state: EditorState, content?: Fragment | Node | readonly Node[]) =>
  state.schema.nodes.paragraph.create({ kind: ordinaryOf(state) }, content);

/** Whether a text is as it is before anything is written in it: one empty paragraph that nothing is said of. */
const isUnwritten = ({ childCount, firstChild }: Node): boolean =>
  childCount === 1 &&
  firstChild?.type.name === 'paragraph' &&
  !firstChild.content.size &&
  firstChild.hasMarkup(firstChild.type);

/** Knows the kinds of the document (`own`), and has the first paragraph of a text that is begun be of the ordinary one. */
export function ordinary(own: () => readonly BasedKind[]): Plugin {
  return new Plugin({
    key,
    own,
    appendTransaction(transactions, before, { doc, tr }) {
      const kind = ordinaryIn(own());
      if (kind === ordinaryKind() || !isUnwritten(before.doc)) return null;
      if (!transactions.some((one) => one.docChanged && !one.getMeta(ySyncPluginKey))) return null;
      const first = doc.firstChild;
      if (first?.type.name !== 'paragraph' || first.attrs.kind !== ordinaryKind()) return null;
      return tr.setNodeMarkup(0, undefined, { ...first.attrs, kind });
    },
  } as ConstructorParameters<typeof Plugin>[0]);
}
