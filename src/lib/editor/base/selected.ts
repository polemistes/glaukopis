/** What is selected in the editor that has the cursor, told to the interface: for the tools for writing (`editorUi.selection`). */

import { NodeSelection } from 'prosemirror-state';
import { CellSelection } from 'prosemirror-tables';
import type { EditorView } from 'prosemirror-view';
import { isByKeys } from '$lib/ui/ring';
import { markActive } from './commands';
import { editorUi, rectAt, type ActiveSelection } from './ui.svelte';

/** Tells what is selected in an editor, and what sort of text it is of. */
export function tellSelected(
  view: EditorView,
  of: Pick<ActiveSelection, 'kind' | 'element' | 'stands'>,
) {
  const { state } = view;
  const { from, to, empty } = state.selection;
  let rect = { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
  try {
    const a = rectAt(view, from);
    const b = rectAt(view, to);
    const left = Math.min(a.left, b.left);
    const right = Math.max(a.right, b.right);
    rect = {
      left,
      right,
      top: a.top,
      bottom: b.bottom,
      width: right - left,
      height: b.bottom - a.top,
    };
  } catch {
    // The position is not on screen.
  }
  const marks: Record<string, boolean> = {};
  for (const [name, type] of Object.entries(state.schema.marks))
    marks[name] = markActive(state, type);
  editorUi.selection = {
    view,
    // A figure, a formula, a note or a citation that is selected is not
    // text that can be set in italics: each has a panel of its own. And
    // cells that are selected have the tools of their table.
    empty:
      empty || state.selection instanceof NodeSelection || state.selection instanceof CellSelection,
    rect,
    marks,
    ...of,
  };
}

/**
 * The editor has lost the cursor: nothing of it is selected a moment later, if it has not got it back. A tool
 * takes it for a moment when it is used. Where the keys have come to the bar with the tools, they act on what is
 * selected still, for as long as the focus is there or in a menu that was opened from it.
 */
export function letGoSelected(view: EditorView, fromTools = false) {
  if (editorUi.selection?.view !== view) return;
  setTimeout(() => {
    if (view.hasFocus() || editorUi.selection?.view !== view) return;
    const at = document.activeElement;
    const atTools = !!at?.closest('[data-bar], [data-writing-tools]') && isByKeys(at);
    if (at && (atTools || (fromTools && at.closest('.menu')))) {
      at.addEventListener('focusout', () => letGoSelected(view, true), { once: true });
      return;
    }
    editorUi.selection = null;
  }, 150);
}
