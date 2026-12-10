/**
 * What a document is made of, as it stands under its element (ADR 0118):
 * each kind of part once, where its first element stands, and the text
 * where it begins. The checklist reads it for the order of the parts, and
 * Look for what a document type made from the document suggests.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { partOf } from '$lib/project/parts';

/**
 * The kinds of the catalogue the elements directly under `at` are, in the
 * order they stand, each once, with `body` where the text begins: in the
 * element's own words, or at the first element that is of no part kind.
 * Elements left out of the document are passed over. A kind of the
 * project is given as the catalogue's kind it is based on.
 */
export function partsStanding(project: Project, at: string): string[] {
  const stands: string[] = [];
  if ((project.node(at)?.words ?? 0) > 0) stands.push('body');
  for (const child of project.tree(at).children.get(at) ?? []) {
    const node = project.node(child);
    if (!node || node.excluded) continue;
    const what = partOf(project, node.kind)?.id ?? 'body';
    if (!stands.includes(what)) stands.push(what);
  }
  return stands;
}

/**
 * The parts that stand in a document, wherever they stand under it: the
 * elements of each kind of the catalogue (or of a kind of the project based
 * on one), in the order of the tree, the kinds in the order their first
 * element stands. An element left out of the document is passed over with
 * everything under it. The tree is walked once, in the order it is kept in.
 */
export function partsInDocument(project: Project, at: string): Map<string, string[]> {
  const tree = project.tree(at);
  const out = new Map<string, string[]>();
  // The elements that are left out, and those under them.
  const gone = new Set<string>();
  for (const id of tree.sequence) {
    if (id === at) continue;
    const node = project.node(id);
    if (!node) continue;
    const parent = tree.parent.get(id);
    if (node.excluded || (parent && gone.has(parent))) {
      gone.add(id);
      continue;
    }
    const kind = node.kind ? partOf(project, node.kind)?.id : undefined;
    if (!kind) continue;
    const elements = out.get(kind);
    if (elements) elements.push(id);
    else out.set(kind, [id]);
  }
  return out;
}
