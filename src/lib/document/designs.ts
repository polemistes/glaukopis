/**
 * The design of a document as its pages are asked for with: the design that
 * its document type gave it, held with the type, and what the document says
 * otherwise, each by its path.
 */

import type { Design, DesignChanges } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';

/** The design of the document of an element. Reactive: what reads it follows it. Nothing of a design the document has not. */
export function designAt(
  project: Project,
  at: string,
): { design?: Design; changes: DesignChanges } {
  void [project, at];
  return { changes: {} };
}
