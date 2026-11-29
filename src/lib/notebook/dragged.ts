/**
 * What snippets and stacks are dragged as, wherever they are dragged from
 * (`docs/plans/snippets-and-stacks.md`, stage 4): one kind of drag, carrying
 * their ids in the order they stand. The page of Snippets takes it on its
 * boxes, stacks and surface; a project in its tree, on its diagram, on its
 * row in the list at the left and in a text being written (`between.ts`,
 * `out.ts`). A snippet goes whole, and a stack with all it holds.
 */

import type { DragPayload } from '$lib/ui/drag.svelte';

/** The kind of the drag of snippets and stacks. */
export const SNIPPETS = 'snippets';

/** The drag of snippets and stacks, in the order given. */
export function snippetsDragged(ids: readonly string[], label: string): DragPayload {
  return { kind: SNIPPETS, data: [...ids], label };
}

/** The snippets and stacks dragged, in their order, where that is what is dragged; none else. */
export function draggedSnippets(payload: DragPayload): string[] | null {
  if (payload.kind !== SNIPPETS || !Array.isArray(payload.data)) return null;
  const ids = payload.data.filter((id): id is string => typeof id === 'string');
  return ids.length ? ids : null;
}
