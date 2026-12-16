/**
 * Through which server a project that is open is shared, as what is known of
 * it besides its document says: for what is to be told of the files it
 * carries (`document/carrying-fonts.ts`). Every window that opens projects
 * says it, the window of the pages too.
 */

import type { Sharing } from '$lib/api/projects';
import type { Project } from './model/project.svelte';

/** How a project is shared, as it can change while it is open. */
interface SharedAs {
  readonly sharing: Sharing | null;
}

const shared = new WeakMap<Project, SharedAs>();

/** Says how a project that was opened is shared. */
export function sayShared(project: Project, as: SharedAs) {
  shared.set(project, as);
}

/** The server a project is shared through, by its address; nothing where it is not shared, or not known here. Reactive, as how it is shared is. */
export function sharedThrough(project: Project): string | null {
  return shared.get(project)?.sharing?.server ?? null;
}
