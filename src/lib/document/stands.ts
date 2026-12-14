/**
 * What a document is made of, as it stands under its element (ADR 0118):
 * each kind of part once, where its first element stands, and the text
 * where it begins. The checklist reads it for the order of the parts, and
 * the tab of the document type for what the document has of its type.
 *
 * Only what stands directly under the element is a part of its document: a
 * bibliography under a chapter is the chapter's (record 0182).
 */

import type { Template } from '$lib/api/templates';
import type { Project } from '$lib/project/model/project.svelte';
import { partOf, partSpec, type PartSpec } from '$lib/project/parts';
import { partsInOrder } from './composition';

/**
 * What each of the elements directly under `at` is in its document, in the
 * order they stand: a kind of the catalogue, `body` where it is of none and
 * so of the text, and nothing where it is left out of the document. A kind of
 * the project is given as the catalogue's kind it is based on.
 */
export function childrenStanding(project: Project, at: string): (string | null)[] {
  return (project.tree(at).children.get(at) ?? []).map((child) => {
    const node = project.node(child);
    if (!node || node.excluded) return null;
    return partOf(project, node.kind)?.id ?? 'body';
  });
}

/** Whether an element has a text of its own, which stands before everything under it. */
export const standsText = (project: Project, at: string): boolean =>
  project.node(at)?.empty === false;

/**
 * The kinds of the catalogue the elements directly under `at` are, in the
 * order they stand, each once, with `body` where the text begins: in the
 * element's own text, or at the first element that is of no part kind.
 * Elements left out of the document are passed over.
 */
export function partsStanding(project: Project, at: string): string[] {
  const stands = new Set<string>(standsText(project, at) ? ['body'] : []);
  for (const what of childrenStanding(project, at)) if (what) stands.add(what);
  return [...stands];
}

/**
 * The parts a document type lists, in its order, each with whether the
 * document of `at` has it. The text is none of them, nor is what the type
 * only suggests.
 */
export function partsOfType(
  project: Project,
  at: string,
  type: Template,
): { part: PartSpec; there: boolean }[] {
  const stands = partsStanding(project, at);
  return partsInOrder(type).flatMap((id) => {
    const part = partSpec(id);
    return part ? [{ part, there: stands.includes(id) }] : [];
  });
}
