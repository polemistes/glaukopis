/**
 * What is pointed at, for the top of Look (stage 12 of the plan of a general
 * writing program): what a chip pressed on the pages names, or where the
 * cursor is in the text of the document. Said in the words a line of the
 * pages is named with (`preview/spots.ts`): `kind:quote`, `heading:2`,
 * `note`, `front` for the title, `text` for a paragraph of text.
 */

import { walkDocument } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';

/** Where the cursor is: in the text of an element, in its name, or in a note; and the kind of the paragraph it is in. */
export interface CursorPlace {
  kind: 'body' | 'title' | 'note';
  element?: string;
  /** The kind of the paragraph the cursor is in, in the text of an element. */
  paragraph: string;
}

/**
 * What the cursor is in, in the document of `at`: a paragraph of a kind, or
 * of text; in an element's name, a heading of the level the document
 * prints it at, or the title where the element is the document; a note.
 * Nothing where the cursor is in no element of the document.
 */
export function pointedByCursor(project: Project, at: string, place: CursorPlace): string | null {
  if (!place.element) return null;
  let found: { level: number; top: boolean } | null = null;
  walkDocument(project, at, (placed) => {
    if (!found && placed.id === place.element) found = { level: placed.level, top: placed.top };
  });
  const where = found as { level: number; top: boolean } | null;
  if (!where) return null;
  if (place.kind === 'note') return 'note';
  if (place.kind === 'title') return where.top ? 'front' : `heading:${Math.max(where.level, 1)}`;
  return place.paragraph && place.paragraph !== 'text' ? `kind:${place.paragraph}` : 'text';
}
