import type { Project } from '$lib/project/model/project.svelte';

/** The fonts that a document carries: each of their files by its hash, and the family it is of. */
export function carriedFonts(_project: Project): { hash: string; family: string }[] {
  return [];
}
