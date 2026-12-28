/**
 * The numbers at places in an editor (`numberings/places.ts`). One is pressed to have another typed for it, dragged to
 * another place as a citation is, and taken away as a letter is. What it shows follows the count of its document.
 */

import type { Node } from 'prosemirror-model';
import { NodeSelection, Plugin } from 'prosemirror-state';
import type { EditorView, NodeView } from 'prosemirror-view';
import { untrack } from 'svelte';
import { topOf } from '$lib/figures/numbering.svelte';
import { numbersOfTexts } from '$lib/numberings/counted.svelte';
import { menuOfPlace, PLACE, pressPlace, showPlaces, type TextOf } from '$lib/numberings/places';
import { putting } from '$lib/numberings/putting.svelte';
import { openContextMenu } from '$lib/ui/menu.svelte';
import { spotAt } from './base/places';
import { placesHeld } from './base/field-marks';
import { currentProject } from './base/references.svelte';
import { anchorOf, hooksOf, OPEN, quietly } from './base/ui.svelte';

/** The text that an editor holds, in the document that it is seen as part of; nothing where it is that of no element. */
export function textIn(view: EditorView): TextOf | null {
  const hooks = hooksOf.get(view);
  const [project, element] = [currentProject(), hooks?.element];
  // That the element is there, not what it is: see `documentOf` in `figures/views.svelte.ts`.
  if (!project || !element || !untrack(() => project.node(element))) return null;
  return { project, element, at: hooks?.at ?? topOf(project, element) };
}

/** The editors in which a number has been drawn, or something said of one, since they were last shown. */
const drawnAnew = new WeakSet<EditorView>();

/** Shows the numbers at the places of a text: when the text has changed, and when the count has. */
export function placeNumbers(): Plugin {
  return new Plugin({
    view(view) {
      /** Whether there are any: what has none follows nothing. */
      let any = $state(placesHeld(view.state.doc) > 0);
      /** The numbers that they were last shown by: while these are the same, a letter that is written costs nothing. */
      let last: unknown;
      const numbers = (text: TextOf | null) =>
        text && numbersOfTexts(text.project, text.at).texts.get(text.element);
      const show = () => {
        const text = any ? textIn(view) : null;
        last = numbers(text);
        drawnAnew.delete(view);
        return !text || showPlaces(view.dom, text);
      };
      const stop = $effect.root(() => {
        $effect(() => void show());
      });
      return {
        update: (v, before) => {
          const isAnew = drawnAnew.has(v);
          if (v.state.doc === before.doc && !isAnew) return;
          any = placesHeld(v.state.doc) > 0;
          if (!any || (!isAnew && untrack(() => numbers(textIn(v))) === last)) return;
          // What the shared document tells of is told here before the project has read it.
          if (untrack(show) && !isAnew) return;
          queueMicrotask(() => !v.isDestroyed && untrack(show));
        },
        destroy: stop,
      };
    },
    props: {
      handleDOMEvents: {
        mousedown(view, event) {
          const isOther = event.button !== 0 || event.shiftKey || event.ctrlKey || event.metaKey;
          if (isOther || !pressToPut(view, { left: event.clientX, top: event.clientY }))
            return false;
          event.preventDefault();
          return true;
        },
      },
    },
  });
}

/** The letter of a text under a point of the window: where it begins, or the next word where that is a space. */
function letterAt(view: EditorView, point: { left: number; top: number }): number | null {
  const at = view.posAtCoords(point);
  const { doc } = view.state;
  if (!at || !doc.resolve(at.pos).parent.isTextblock) return null;
  let { pos } = at;
  const there = doc.resolve(pos);
  if (there.nodeBefore?.isText) {
    // The cursor would come after a letter that is pressed at its end.
    const [begins, ends] = [view.coordsAtPos(pos - 1, 1), view.coordsAtPos(pos, -1)];
    const isOnLine = begins.top < ends.bottom && ends.top < begins.bottom;
    const [low, high] = [begins.left, ends.left].sort((a, b) => a - b);
    if (isOnLine && low <= point.left && point.left < high) pos--;
  }
  const rest = there.parent.textBetween(
    pos - there.start(),
    there.parent.content.size,
    null,
    '\uFFFC',
  );
  const spaces = /^[ \u00a0]+(?!$|\uFFFC)/.exec(rest)?.[0].length ?? 0;
  return pos + spaces;
}

/**
 * Puts the next number where the text is pressed, while *Place numbers* is on: also where the press has only now given the
 * text its editor. Whether the press was for that.
 */
export function pressToPut(view: EditorView, point: { left: number; top: number }): boolean {
  const text = textIn(view);
  if (!text || !view.editable || !putting.isOn(text.project)) return false;
  const pos = letterAt(view, point);
  if (pos === null) return false;
  const taken = putting.press({ element: text.element, ...spotAt(view.state.doc, pos, 'body') });
  if (taken) view.focus();
  return taken;
}

/** A number at a place in an editor. */
export class PlaceView implements NodeView {
  dom: HTMLElement;
  #node: Node;
  #view: EditorView;
  #getPos: () => number | undefined;

  constructor(node: Node, view: EditorView, getPos: () => number | undefined) {
    this.#node = node;
    this.#view = view;
    this.#getPos = getPos;
    this.dom = document.createElement('span');
    this.dom.className = PLACE;
    this.dom.setAttribute('role', 'button');
    this.dom.contentEditable = 'false';
    this.dom.dataset.numbering = String(node.attrs.numbering);
    this.dom.addEventListener('click', this.#open);
    this.dom.addEventListener('contextmenu', this.#menu);
    // Selected, it is opened by Enter.
    this.dom.addEventListener(OPEN, this.#open);
    drawnAnew.add(view);
  }

  /** It is selected, so that it is seen which is changed. */
  #select(): number | undefined {
    const pos = this.#getPos();
    if (pos === undefined || !this.#view.editable) return undefined;
    const { state } = this.#view;
    quietly(this.#view, () =>
      this.#view.dispatch(state.tr.setSelection(NodeSelection.create(state.doc, pos))),
    );
    return pos;
  }

  #open = (event: Event) => {
    event.preventDefault();
    const pos = this.#select();
    // One that is there is typed for anew, where it is of the numbering that numbers are placed for.
    const text = pos === undefined ? null : textIn(this.#view);
    if (text && putting.isOn(text.project)) {
      const spot = spotAt(this.#view.state.doc, pos!, 'body');
      if (putting.press({ element: text.element, ...spot })) return;
    }
    if (pos !== undefined) pressPlace(this.dom, anchorOf(this.#view, this.dom, pos));
  };

  #menu = (event: MouseEvent) => {
    const items = menuOfPlace(this.dom);
    if (!items || this.#select() === undefined) return;
    this.#view.focus();
    openContextMenu(event, items);
  };

  update(node: Node): boolean {
    if (node.type !== this.#node.type || node.attrs.numbering !== this.#node.attrs.numbering)
      return false;
    if (node.attrs.said !== this.#node.attrs.said) drawnAnew.add(this.#view);
    this.#node = node;
    return true;
  }

  stopEvent(event: Event): boolean {
    return ['click', 'mousedown', 'contextmenu'].includes(event.type);
  }

  ignoreMutation(): boolean {
    return true;
  }

  destroy() {
    this.dom.removeEventListener('click', this.#open);
    this.dom.removeEventListener('contextmenu', this.#menu);
    this.dom.removeEventListener(OPEN, this.#open);
  }
}
