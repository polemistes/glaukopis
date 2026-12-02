/**
 * What is chosen on a surface by a press (`SurfaceView.svelte`): as a press
 * chooses wherever snippets and elements stand (`notebook/page.svelte.ts`),
 * alone, with Ctrl one more or one less, with Shift all from the one pressed
 * last in the order the surface is read; a press without a key on one already
 * chosen keeps what is chosen, to be dragged together.
 */

import { selectionAfter, selectionHow } from '$lib/notebook/page.svelte';

export interface Pressed {
  /** What is chosen after the press. */
  selection: string[];
  /** Where a range taken with Shift begins from now. */
  anchor: string | null;
  /** Whether the one pressed is chosen after it. */
  chosen: boolean;
}

export function pressed(
  event: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean },
  id: string,
  selection: readonly string[],
  order: readonly string[],
  anchor: string | null,
): Pressed {
  const how = selectionHow(event);
  if (how === 'one')
    return {
      selection: selection.includes(id) ? [...selection] : [id],
      anchor: id,
      chosen: true,
    };
  const next = selectionAfter(selection, order, id, anchor, how);
  const keep = how === 'range' && anchor !== null && order.includes(anchor);
  return { selection: next, anchor: keep ? anchor : id, chosen: next.includes(id) };
}

/** What of the chosen is dragged, in the order given: without what lies under another of them, which goes with that one. */
export function draggedOf(
  chosen: ReadonlySet<string>,
  order: readonly string[],
  parentOf: (id: string) => string | undefined,
): string[] {
  const under = (id: string) => {
    for (let up = parentOf(id); up; up = parentOf(up)) if (chosen.has(up)) return true;
    return false;
  };
  return order.filter((id) => chosen.has(id) && !under(id));
}
