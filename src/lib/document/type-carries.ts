/**
 * What a type of the writer's own carries into a document that is given it
 * (step 22 of the typesetting anew): the writer's own kinds of paragraph and
 * of words that the document it was saved of had, where this one has none of
 * the same id; and the files of the fonts it is set in, which the document
 * then carries as it carries a font chosen for its words
 * (`carrying-fonts.ts`), so that its pages are the same on every computer.
 * The pictures of its design are of the project as soon as an element holds
 * the type, as they are wherever a design says them (`designPictures`).
 *
 * Wherever a type comes to be held, the kinds are given in the same change
 * (`kindsCarried`), and the fonts after it (`carryTypeFonts`).
 */

import { fontsOfLibrary } from '$lib/api/pages';
import type { Template } from '$lib/api/templates';
import { files } from '$lib/files/store.svelte';
import type { Project } from '$lib/project/model/project.svelte';

/**
 * Gives the project the kinds a type carries that it has none of: as part
 * of the change that has an element hold the type, where the writer chose
 * it (`chosen`), else as one of the program's. Gives their ids.
 */
export function kindsCarried(project: Project, type: Template, chosen = false): string[] {
  return type.ownKinds?.length ? project.takeOwnKinds(type.ownKinds, chosen) : [];
}

/**
 * Has the project carry the files of the fonts a type names that it does not
 * carry yet, where the library has them. Never fails: without them the pages
 * are set in what stands in for those fonts, and say so.
 */
export async function carryTypeFonts(project: Project, type: Template): Promise<void> {
  const carried = new Set(project.fonts.map((font) => font.hash));
  const lacking = (type.fonts ?? []).filter((hash) => !carried.has(hash));
  if (!lacking.length) return;
  try {
    const found = await fontsOfLibrary(lacking);
    // Known to be here before the document says them, so that the pages are made again but once.
    if (found.length && files.loaded) await files.reload();
    if (project.closed) return;
    project.keepFonts(found);
  } catch (error) {
    console.warn('the fonts of a type could not be carried', error);
  }
}
