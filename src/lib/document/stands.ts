/**
 * What a document is made of, as it stands under its element:
 * each kind of part once, where its first element stands, and the text
 * where it begins. The checklist reads it for the order of the parts, and
 * a part of a type is added where the type has it (`adding-parts.ts`).
 *
 * Only what stands directly under the element is a part of its document: a
 * bibliography under a chapter is the chapter's.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { partOf } from '$lib/project/model/parts';
import { isWithoutText } from '$lib/project/model/standing';

/**
 * What each of the elements directly under `at` is in its document, in the
 * order they stand: the part of the catalogue it is set as, `body` where it is
 * set as none and so of the text. One that is not printed is the part it is set as all the same, so that no other
 * is made beside it, and nothing where it is set as none.
 */
export function childrenStanding(project: Project, at: string): (string | null)[] {
  return (project.tree(at).children.get(at) ?? []).map((child) => {
    const node = project.node(child);
    if (!node) return null;
    return partOf(project, child)?.id ?? (isWithoutText(node) ? null : 'body');
  });
}

/** Whether an element has a text of its own, which stands before everything under it. */
export const standsText = (project: Project, at: string): boolean =>
  project.node(at)?.empty === false;

/**
 * The kinds of the catalogue the elements directly under `at` are, in the
 * order they stand, each once, with `body` where the text begins: in the
 * element's own text, or at the first element that is of no part kind.
 * Elements left out of the document that are set as no part are passed over.
 */
export function partsStanding(project: Project, at: string): string[] {
  const stands = new Set<string>(standsText(project, at) ? ['body'] : []);
  for (const what of childrenStanding(project, at)) if (what) stands.add(what);
  return [...stands];
}
