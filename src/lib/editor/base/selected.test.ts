import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { EditorView } from 'prosemirror-view';
import { letGoSelected } from './selected';
import { editorUi } from './ui.svelte';

/** An editor that has lost the cursor, and a bar with a tool beside it. */
const view = { hasFocus: () => false } as EditorView;
let byKey = true;
beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML =
    '<div data-bar><button id="bold"></button></div><div class="menu" tabindex="-1"></div><button id="else"></button>';
  // jsdom knows no focus come to by the keys.
  const matches = Element.prototype.matches;
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, css) {
    return css === ':focus-visible' ? byKey : matches.call(this, css);
  });
  editorUi.selection = { view, kind: 'body' } as typeof editorUi.selection;
});
afterEach(() => {
  editorUi.selection = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});
const go = (css: string) => {
  document.querySelector<HTMLElement>(css)!.focus();
  vi.advanceTimersByTime(200);
  return !!editorUi.selection;
};

it('leaves what is selected to the tools that the keys have come to, and to a menu of theirs', () => {
  letGoSelected(view);
  expect(go('#bold')).toBe(true);
  expect(go('.menu')).toBe(true);
  expect(go('#bold')).toBe(true);
  expect(go('#else')).toBe(false);
});

it('lets go of it where a button of the bar was pressed, or another menu opened', () => {
  byKey = false;
  letGoSelected(view);
  expect(go('#bold')).toBe(false);
  editorUi.selection = { view, kind: 'body' } as typeof editorUi.selection;
  letGoSelected(view);
  expect(go('.menu')).toBe(false);
});
