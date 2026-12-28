/**
 * The elements whose names are not printed, though they have one: the design says it, and the core tells it with the
 * numbers of the document (`figures/numbering.svelte.ts`), from where it is handed in here. A numbering that counts the
 * names of elements counts those that are printed.
 */

import type { Project } from '$lib/project/model/project.svelte';

const told = new WeakMap<Project, Map<string, ReadonlySet<string>>>();
/** Rises when something else is told than before. */
let tellings = $state(0);

/** Those of the document of an element, as they were told last. */
export function unprintedAt(project: Project, at: string): ReadonlySet<string> {
  void tellings;
  return told.get(project)?.get(at) ?? NONE;
}

const NONE: ReadonlySet<string> = new Set();

export function tellUnprinted(project: Project, at: string, ids: readonly string[]) {
  const before = told.get(project)?.get(at) ?? NONE;
  if (ids.length === before.size && ids.every((id) => before.has(id))) return;
  let ofProject = told.get(project);
  if (!ofProject) told.set(project, (ofProject = new Map()));
  ofProject.set(at, new Set(ids));
  tellings++;
}
