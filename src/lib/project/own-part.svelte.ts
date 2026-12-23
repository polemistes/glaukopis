/**
 * A part of the writer's own, asked for from *Set as*: what they call it, and
 * the elements it is made for. The view of the project shows the dialog
 * (`OwnPartDialog.svelte`).
 */

import { addOwnPart } from '$lib/document/levels';
import type { Project } from './model/project.svelte';

class OwnPartUi {
  /** The elements a part of one's own is asked for, in their project. */
  asked = $state<{ project: Project; ids: string[] } | null>(null);
}

export const ownPartUi = new OwnPartUi();

/** Asks for a part of one's own, which these elements are then set as. */
export function askOwnPart(project: Project, ids: string[]) {
  ownPartUi.asked = { project, ids };
}

/**
 * Adds a part of one's own to the document of the elements, called as the
 * writer says, and sets them as it: one step of undo. Returns its id.
 */
export function makeOwnPart(project: Project, ids: string[], called: string): string | null {
  if (!ids.length) return null;
  project.checkpoint();
  const id = project.transact(() => {
    const made = addOwnPart(project, ids[0], called);
    if (made) project.setAs(ids, made);
    return made;
  });
  project.checkpoint();
  return id;
}
