/**
 * What the rows of a document's elements in the list at the left are
 * dragged as: the document by its id, whether it is open or not, and the
 * elements. The rows of another document and of its elements take it
 * (`into-document.ts`), the row of a folder (`into-folder.ts`), and the
 * views of a document, among their elements.
 */

import type { Project } from '$lib/project/model/project.svelte';
import type { DragPayload } from '$lib/ui/drag.svelte';

/** What is dragged when elements are. */
export interface ElementsPayload {
  project: Project;
  /** The element in view where the drag began. */
  at: string;
  ids: string[];
  /** From the centre of the first element to the pointer, on the canvas. */
  grab: { x: number; y: number };
}

export const ELEMENTS_OF = 'elements-of';

export interface ElementsOf {
  /** The project, by its id. */
  project: string;
  ids: string[];
}

/** The elements dragged by their rows, where that is what is dragged; none else. */
export function elementsOf(payload: DragPayload): ElementsOf | null {
  if (payload.kind !== ELEMENTS_OF) return null;
  const data = payload.data as Partial<ElementsOf> | null;
  if (!data || typeof data.project !== 'string' || !Array.isArray(data.ids)) return null;
  return { project: data.project, ids: data.ids.filter((id) => typeof id === 'string') };
}
