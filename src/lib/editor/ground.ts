/**
 * The ground of words: the colour behind them, a highlight. A
 * mark of words as bold and italic are, with the colour it holds. It is
 * set of the words selected in any text, by a key, from the Marks menu and
 * from a tool of its own with the colours in the bar of a text; and every
 * kind of document sets it.
 */

import type { Command, EditorState } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import { t } from '$lib/i18n';
import { testHook } from '$lib/shell/testing';
import { colourOf } from '$lib/util/colours';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { GROUND, MARKER } from '$lib/project/model/schema';
import { inParagraph } from './base/in-paragraph';

/** The colours offered, those of marker pens, by their plain names. */
export const GROUNDS: readonly (readonly [string, string])[] = [
  ['yellow', MARKER],
  ['green', '#b7eb8f'],
  ['blue', '#a5d8ff'],
  ['pink', '#fcc2d7'],
  ['orange', '#ffc078'],
  ['purple', '#d0bfff'],
  ['grey', '#dee2e6'],
];

/** The highlight there was before: a kind of words, of one colour, which this takes the place of. */
const OLD_KIND = 'highlight';
const isOld = (mark: { type: { name: string }; attrs: Record<string, unknown> }) =>
  mark.type.name === 'kind' && mark.attrs.name === OLD_KIND;

/**
 * Sets the ground of what is selected, or of what is written next where
 * nothing is; with nothing given, takes it away. Words that had the
 * highlight there was before are no longer of that kind: the ground stands
 * in its place, or nothing.
 */
export function setGround(value: unknown): Command {
  return inParagraph((state, dispatch) => {
    const type = state.schema.marks[GROUND];
    if (!type) return false;
    const none = value == null || value === '';
    const colour = none ? null : colourOf(value);
    if (!none && !colour) return false;
    const attrs = colour ? { value: colour } : null;
    if (dispatch) {
      const { from, to, empty } = state.selection;
      const tr = state.tr;
      if (empty) {
        if (attrs) tr.addStoredMark(type.create(attrs));
        else tr.removeStoredMark(type);
      } else {
        state.doc.nodesBetween(from, to, (node, pos) => {
          if (!node.isText) return true;
          const old = node.marks.find(isOld);
          if (old) tr.removeMark(Math.max(pos, from), Math.min(pos + node.nodeSize, to), old);
          return false;
        });
        if (attrs) tr.addMark(from, to, type.create(attrs));
        else tr.removeMark(from, to, type);
      }
      dispatch(tr.scrollIntoView());
    }
    return true;
  });
}

/**
 * The ground of the words selected: the colour all of them have; `null`
 * where none has any; `undefined` where they differ. With nothing
 * selected, what is written next would have. The highlight there was
 * before counts as the yellow.
 */
export function groundAt(state: EditorState): string | null | undefined {
  const held = (marks: readonly { type: { name: string }; attrs: Record<string, unknown> }[]) => {
    const mark = marks.find((m) => m.type.name === GROUND);
    if (mark) return colourOf(mark.attrs.value) ?? MARKER;
    return marks.some(isOld) ? MARKER : null;
  };
  const { from, to, empty, $from } = state.selection;
  if (empty) return held(state.storedMarks ?? $from.marks());
  let found: string | null | undefined;
  let any = false;
  state.doc.nodesBetween(from, to, (node) => {
    if (!node.isText) return true;
    const value = held(node.marks);
    if (!any) found = value;
    else if (found !== value) found = undefined;
    any = true;
    return false;
  });
  return any ? found : null;
}

/** The colour last chosen, which the key and the Marks menu set: the yellow until another is. */
let lastChosen: string = MARKER;
export const lastGround = () => lastChosen;

/** Sets the ground from the tools: a colour, which is the one the key sets from then on, or none. */
export function putGround(view: EditorView, value: string | null): void {
  if (view.isDestroyed) return;
  const colour = value ? colourOf(value) : null;
  if (colour) lastChosen = colour;
  setGround(colour)(view.state, view.dispatch, view);
  view.focus();
}

/**
 * Highlights what is selected in the colour last chosen, or takes the
 * highlight away where any of it has one: as bold is turned on and off.
 */
export const toggleGround: Command = (state, dispatch, view) =>
  setGround(groundAt(state) === null ? lastChosen : null)(state, dispatch, view);

/** Opens the system's own chooser of colours, and gives what was chosen. */
function anyColour(from: string, chosen: (value: string) => void) {
  const field = document.createElement('input');
  field.type = 'color';
  field.value = from;
  field.tabIndex = -1;
  field.setAttribute('aria-hidden', 'true');
  field.style.cssText = 'position: fixed; width: 0; height: 0; opacity: 0; pointer-events: none;';
  field.addEventListener('change', () => {
    chosen(field.value);
    field.remove();
  });
  // Where the chooser is closed with nothing chosen, the field is taken away the next time one is asked for.
  document.querySelectorAll('input[data-any-ground]').forEach((old) => old.remove());
  field.dataset.anyGround = '';
  document.body.append(field);
  field.click();
}

/** The menu of grounds for the words selected in a text: none, those of marker pens, and any other. */
export function groundItems(view: EditorView): MenuItem[] {
  const now = groundAt(view.state);
  const put = (value: string | null) => putGround(view, value);
  return [
    { label: t('editor-highlight-none'), checked: now === null, action: () => put(null) },
    { kind: 'separator' },
    ...GROUNDS.map(([name, value]): MenuItem => ({
      label: t(`editor-highlight-${name}`),
      colour: value,
      checked: now === value,
      action: () => put(value),
    })),
    { kind: 'separator' },
    {
      label: t('editor-highlight-other'),
      action: () => anyColour(typeof now === 'string' ? now : MARKER, put),
    },
  ];
}

// For the scripts of the running application, which cannot press the system's chooser of colours: any colour, as if chosen there, in the text that was written in last.
let last: EditorView | null = null;
/** Says which text the scripts' own way in acts on: the one whose menu of grounds was opened last. */
export function groundsOpenedIn(view: EditorView) {
  last = view;
}
testHook('__glaukopisGround', (value: string | null) => {
  if (last && !last.isDestroyed) putGround(last, value);
});
