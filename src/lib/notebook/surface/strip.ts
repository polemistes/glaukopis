/**
 * What the strip of a surface hands over when a snippet is dragged from it
 * onto the ground (`Strip.svelte`), and which snippets stand in it.
 */

import type { DragPayload } from '$lib/ui/drag.svelte';
import type { Notebook } from '../model/notebook.svelte';
import type { SnippetRecord } from '../model/types';

/** What a snippet dragged from the strip is, for what takes it. */
export const SNIPPET_UNPLACED = 'notebook-unplaced';

/** What is dragged from the strip: the snippet, of which notebook. */
export interface UnplacedPayload {
  notebook: Notebook;
  snippet: string;
}

/** The snippet dragged from the strip of this notebook, if that is what is dragged. */
export function unplacedOf(payload: DragPayload, notebook: Notebook): string | null {
  if (payload.kind !== SNIPPET_UNPLACED) return null;
  const data = payload.data as UnplacedPayload;
  return data.notebook === notebook ? data.snippet : null;
}

/**
 * The snippets of a box, newest first, parted into those whose cards lie on its
 * surface (the oldest first, so that the newest lie on top) and those that
 * stand in the strip (the newest first).
 */
export function partSnippets(
  list: SnippetRecord[],
  box: string,
): { placed: SnippetRecord[]; unplaced: SnippetRecord[] } {
  const placed: SnippetRecord[] = [];
  const unplaced: SnippetRecord[] = [];
  for (const snippet of list) {
    if (snippet.box !== box) continue;
    if (snippet.at) placed.push(snippet);
    else unplaced.push(snippet);
  }
  return { placed: placed.reverse(), unplaced };
}
