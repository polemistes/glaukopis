/**
 * What was read from a file made into elements of a project, with the kinds of paragraph and of words that it is of: those that
 * the document lacks are brought into it (`kinds-of-types.ts`). One step of undo.
 */

import { makeImported, type Made } from '$lib/project/model/import';
import type { Project } from '$lib/project/model/project.svelte';
import { bringKindsOf } from './kinds-of-types';

/** The same as `makeImported`, which it is given all of. */
export function takeImported(project: Project, ...of: DropFirst<Parameters<typeof makeImported>>) {
  const made: Made | null = makeImported(project, ...of);
  if (made) bringKindsOf(project, made.elements);
  project.checkpoint();
  return made;
}

type DropFirst<T extends unknown[]> = T extends [unknown, ...infer Rest] ? Rest : never;
