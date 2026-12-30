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
 * The text of each element is an editor of its own, and one in which something
 * from another is dropped takes it for something from outside, which is put in
 * and taken out of nothing. So the text that the drag began in is kept too, and what was
 * dragged is taken out of it as it is dropped in another, unless a copy is asked for.
 *
 * What stands by itself, as an image or a table, is dragged with its captions,
 * and need not be selected. It is found in the text by what is dragged (`groupOf`),
 * is taken out with those it has, and never parts another from its own (`dropThing`).
 *
 * Something from beside the text that stands by itself in it is let go of on a
 * paragraph, or in the space between two (`letGoAt`).
 */

import type { Slice } from 'prosemirror-model';
import { NodeSelection, Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import { dropPoint } from 'prosemirror-transform';
import type { EditorView } from 'prosemirror-view';
import { ySyncPluginKey } from 'y-prosemirror';
import type { XmlFragment } from 'yjs';
import { groupOf, outsideAt, thingIn } from './captions';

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

/** The text of an element that an editor holds; nothing of one that holds another text, as a note does. */
const heldBy = (view: EditorView): XmlFragment | undefined =>
  (ySyncPluginKey.getState(view.state) as { type?: XmlFragment } | undefined)?.type;

/** The editor that a drag began in, for as long as it goes on. */
let begunIn: EditorView | null = null;

/** Whether a copy is asked for as something is let go of: by the key that the editor asks for one by. */
export const isCopied = (event: DragEvent) =>
  /Mac/.test(navigator.platform) ? event.altKey : event.ctrlKey;

/**
 * Whether what happens on a sign that is drawn in a text, as the name of a kind or a number, is the sign's own and no
 * business of the editor's: all but what is dragged over it and dropped on it, which is for the text that it stands in.
 */
export const isOfSign = (event: Event) => !/^(drag|drop)/.test(event.type);

/** What stands in a piece of a text: its words, and what else there is by its name. */
function contentOf({ content }: Slice): string {
  let words = '';
  const others: string[] = [];
  content.descendants((node) => {
    if (node.isText) words += node.text;
    else if (node.isAtom) others.push(node.type.name);
  });
  return JSON.stringify([words, others]);
}

/** Takes what is dragged out of the text that it was dragged from, as it is dropped in another that can hold all of it. */
function takeOut(from: EditorView, slice: Slice) {
  // A thing that was dragged without being selected is told by the editor as `node`, which its types do not say.
  const dragging = from.dragging as { slice: Slice; node?: NodeSelection } | null;
  if (!dragging || !from.editable || contentOf(slice) !== contentOf(dragging.slice)) return;
  const thing = groupOf(from.state, dragging.slice);
  if (thing) return from.dispatch(from.state.tr.delete(thing.from, thing.to));
  const { node } = dragging;
  const words = draggedIn(from);
  // The web view may have let the selection go, as within one text.
  if (!node && words) {
    const { doc, tr } = from.state;
    from.dispatch(tr.setSelection(TextSelection.create(doc, words.from, words.to)));
  }
  const { tr } = from.state;
  if (node) node.replace(tr);
  else tr.deleteSelection();
  // It is cut there: the marks of its lines go with it (`keys.ts`).
  if (tr.docChanged) from.dispatch(tr.setMeta('uiEvent', 'cut'));
}

/**
 * Drops what stands by itself where the editor would, but never between a thing and its captions; and takes it out where
 * it stood in this text, where it is moved. It is left selected. Returns whether it is something of the kind.
 */
function dropThing(view: EditorView, event: DragEvent, slice: Slice, moved: boolean): boolean {
  const { state } = view;
  const thing = thingIn(state, slice);
  const at = thing && view.posAtCoords({ left: event.clientX, top: event.clientY });
  const place = at && dropPoint(state.doc, at.pos, slice);
  if (!thing || place == null) return false;
  const to = outsideAt(state, place);
  const from = moved && view.dragging ? groupOf(state, view.dragging.slice) : null;
  // Dropped on itself it stays where it is.
  if (from && to >= from.from && to <= from.to) return true;
  const { tr } = state;
  if (from) tr.delete(from.from, from.to);
  let pos = tr.mapping.map(to);
  tr.insert(pos, slice.content);
  for (const node of slice.content.content) {
    if (node === thing) break;
    pos += node.nodeSize;
  }
  view.focus();
  view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos)).setMeta('uiEvent', 'drop'));
  return true;
}

export function movesDragged(): Plugin<Dragged | null> {
  return new Plugin<Dragged | null>({
    key,
    view: (view) => ({
      destroy() {
        if (begunIn === view) begunIn = null;
      },
    }),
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
          begunIn = view;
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
          begunIn = null;
          // After the drop, which is read first where the drop was in this text.
          if (draggedIn(view)) say(view, null);
          return false;
        },
      },
      handleDrop(view, event, slice, moved) {
        const [text, from] = [heldBy(view), begunIn && heldBy(begunIn)];
        // Before it is put in here, so that an image is the same one still, and words that are a target.
        if (text && from && text !== from && !isCopied(event)) takeOut(begunIn!, slice);
        if (dropThing(view, event, slice, moved)) return true;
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
