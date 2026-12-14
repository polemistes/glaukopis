/**
 * The fonts that a document carries (`project/model/changing/fonts.ts`), as
 * what asks the core for pages, or for what a font has, names them.
 */

import type { Project } from '$lib/project/model/project.svelte';

/** A font that is in a file which the document carries: a file that holds several is there once for each. */
export interface FontCarried {
  hash: string;
  family: string;
}

/** The fonts that the project of a document carries. Reactive, as what else is read of a project. */
export function carriedFonts(project: Project): FontCarried[] {
  return project.fonts.flatMap(({ hash, families }) =>
    families.map((family) => ({ hash, family })),
  );
}
