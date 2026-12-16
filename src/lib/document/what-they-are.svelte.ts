/**
 * What the elements of a document are, *Chapter*, *Part*, *Abstract*, as it is
 * said where they stand: in their rows in the list and the outline, over their
 * names in the text and on their boxes in the diagram (`project/PartWord.svelte`).
 * It is said while the pages of the document are shown, in a side or in a window
 * of their own, or its Document properties are open, and not otherwise.
 */

import { numbering } from '$lib/figures/numbering.svelte';
import { pagesApart } from '$lib/pages/window/apart.svelte';
import { documentOf } from '$lib/project/layout';
import type { Project } from '$lib/project/model/project.svelte';
import { openProjects } from '$lib/project/open-projects.svelte';
import { isMap, sides } from '$lib/project/sides.svelte';
import { aboutDocumentUi } from './about-document.svelte';
import { levelsAt } from '$lib/project/levels';
import { whatIs, type Is } from './divisions';

/** What is said of an element in its place: what it is, or that it is nothing, which it can be made something from. */
export interface Says {
  is: Is | null;
  /** The document it is of, by its top: what it is set as is offered there. */
  document: string;
}

/** The documents of a project that are looked at as they are printed, each by its element. */
function documentsShown(project: Project): string[] {
  const out = new Set<string>();
  for (const side of sides.sides) {
    if (!isMap(side) || side.mode !== 'pages' || !side.at) continue;
    const open = openProjects.get(side.project);
    if (open?.project === project) out.add(documentOf(open.document, project.nodes, side.at));
  }
  const apart = pagesApart.shown;
  if (apart && openProjects.get(apart.project)?.project === project) out.add(apart.at);
  const asked = aboutDocumentUi.request;
  if (asked?.project === project) out.add(asked.at);
  return [...out];
}

/**
 * What tells it of each element of a project; nothing while none is said.
 * Reactive, and worked out once for all the rows that read it: what is told of
 * one element is looked up, however many there are. Nothing is said of the top
 * of a document, which is no part of it, nor of what is nothing in a document
 * that has neither levels nor other parts.
 */
export function whatTheyAre(project: Project | null): ((id: string) => Says | null) | null {
  if (!project) return null;
  const documents = documentsShown(project).map((at) => ({
    at,
    holds: project.tree(at).depth,
    levels: levelsAt(project, at),
    told: numbering.of(project, at).is,
  }));
  if (!documents.length) return null;
  // Of two, one within the other, an element is of that which is nearest over it.
  documents.sort((a, b) => a.holds.size - b.holds.size);
  return (id) => {
    const of = documents.find(({ at, holds }) => id !== at && holds.has(id));
    if (!of) return null;
    const is = whatIs(project, of.at, id, of.told, of.levels);
    return is || of.levels.levels.length || of.levels.others.length
      ? { is, document: of.at }
      : null;
  };
}
