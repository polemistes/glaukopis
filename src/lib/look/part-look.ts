/**
 * What is asked of Look for the part an element is, from the button beside
 * the part's name in the text and from the element's menu: the part at the
 * top of Look with its rows, as a chip pressed on the pages asks it
 * (`preview/spots.ts`), the changes holding for the document.
 */

import { lookFor } from '$lib/preview/spots';
import type { Project } from '$lib/project/model/project.svelte';
import { kindLabel, partOf } from '$lib/project/parts';
import { lookUi, type LookRequest } from './look.svelte';

/**
 * What Look is asked for, for the part of an element; nothing where the
 * element has none. A part of one's own is looked for as what it is in the
 * document; one that is nothing in particular there has no rows, and Look
 * opens at its parts.
 */
export function partLook(project: Project, element: string): LookRequest | null {
  const kind = project.node(element)?.kind;
  if (!kindLabel(project, kind)) return null;
  const part = partOf(project, kind);
  if (!part) return { section: 'contents', of: element };
  // The bibliography is named by its own name on the pages, and has its own rows.
  const what = part.id === 'bibliography' ? 'bibliography' : `part:${part.id}`;
  return { ...lookFor(what), what, of: element };
}

/** Opens Look at the part of an element. */
export function openPartLook(project: Project, element: string) {
  const request = partLook(project, element);
  if (request) lookUi.open(request);
}
