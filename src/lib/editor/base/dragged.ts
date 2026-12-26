/**
 * What is dragged within a text, kept from where the drag begins to where
 * it is dropped.
 *
 * Words that are selected are dragged as the web view and the editor have
 * it, and the editor takes what was dragged away by its selection. The web
 * view of Linux lets the selection go as soon as the drag has begun (it puts
 * the cursor where the button was pressed), so nothing was taken away, and
 * the words stood in both places. Where they stood is therefore kept here,
 * through whatever is changed in the text meanwhile, and the selection is
 * put back before the editor reads the drop.
 *
 * Something from beside the text that stands by itself in it, as an image or a
 * table, is let go of on a paragraph, or in the space between two (`letGoAt`).
 */

import { Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';

/** What is dragged: where it stands. */
export interface Dragged {
  from: number;
  to: number;
}

const key = new PluginKey<Dragged | null>('dragged');

/** What is being dragged in a text; nothing, where nothing of it is. */
export const draggedIn = (view: EditorView): Dragged | null => key.getState(view.state) ?? null;

/**
 * What is dragged is said when the event that began the drag is over: the
 * web view is not to be given anything to draw anew while it begins one.
 */
function say(view: EditorView, held: Dragged | null) {
  setTimeout(() => {
    if (!view.isDestroyed) view.dispatch(view.state.tr.setMeta(key, held));
  });
}

export function movesDragged(): Plugin<Dragged | null> {
  return new Plugin<Dragged | null>({
    key,
    state: {
      init: () => null,
      apply(tr, was) {
        const said = tr.getMeta(key) as Dragged | null | undefined;
        if (said !== undefined) return said;
        if (!was || !tr.docChanged) return was;
        const from = tr.mapping.map(was.from, 1);
        const to = tr.mapping.map(was.to, -1);
        return from < to ? { ...was, from, to } : null;
      },
    },
    props: {
      handleDOMEvents: {
        dragstart(view, event) {
          const { selection } = view.state;
          const at =
            selection instanceof TextSelection && !selection.empty
              ? view.posAtCoords({ left: event.clientX, top: event.clientY })
              : null;
          const held =
            at && at.pos >= selection.from && at.pos <= selection.to
              ? { from: selection.from, to: selection.to }
              : null;
          if (held || draggedIn(view)) say(view, held);
          return false;
        },
        dragend(view) {
          // After the drop, which is read first where the drop was in this text.
          if (draggedIn(view)) say(view, null);
          return false;
        },
      },
      handleDrop(view, event, _slice, moved) {
        const held = draggedIn(view);
        if (!held) return false;
        const tr = view.state.tr.setMeta(key, null);
        const at = moved ? view.posAtCoords({ left: event.clientX, top: event.clientY }) : null;
        // Words dropped on themselves stay where they are.
        const onItself = !!at && at.pos >= held.from && at.pos <= held.to;
        const { selection } = view.state;
        // What was dragged is what is taken away: the editor takes its selection.
        if (moved && !onItself && (selection.from !== held.from || selection.to !== held.to))
          tr.setSelection(TextSelection.create(view.state.doc, held.from, held.to));
        view.dispatch(tr);
        return onItself;
      },
    },
  });
}

/**
 * The place in a text where something that stands by itself is let go of: that nearest the pointer, but between two
 * paragraphs where the pointer is in the space between them, which the web view tells as a place in the one or the other.
 */
export function letGoAt(view: EditorView, { x, y }: { x: number; y: number }): number | undefined {
  const at = view.posAtCoords({ left: x, top: y })?.pos;
  if (at === undefined) return undefined;
  const $at = view.state.doc.resolve(at);
  const paragraph = $at.parent.isTextblock && $at.depth > 0 ? view.nodeDOM($at.before()) : null;
  if (!(paragraph instanceof Element)) return at;
  const { top, bottom } = paragraph.getBoundingClientRect();
  return y < top ? $at.before() : y > bottom ? $at.after() : at;
}
