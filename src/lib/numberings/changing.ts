/**
 * The numberings that reach an element, and how one is changed where it is: in the element that it belongs to, or in
 * what the document says of its type. Each change is one step of undo, as the other settings of an element are.
 */

import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { numberingsReaching, type Reached } from '$lib/project/model/numberings-reach';
import { namesOf } from './names';
import { ofTypeAt, sayOfType } from './of-type';
import type { Change } from './settings';

/** The way to an element from the topmost whose numberings can reach it: one in *Boxes* is a text of its own, which nothing over that reaches. */
function wayTo(project: Project, element: string): { way: string[]; inBox: boolean } {
  const path = project.pathTo(element);
  const boxes = path.findLastIndex((id) => !!project.node(id)?.boxes);
  const way = path.slice(boxes + 1);
  return boxes < 0 || !way.length ? { way: path, inBox: false } : { way, inBox: true };
}

/** The element that a numbering belongs to that is to reach all of the document from here: that of the document, or the topmost of a text in a box. */
export function ownerIn(project: Project, at: string, element: string): string {
  const { way } = wayTo(project, element);
  return way.includes(at) ? at : (way[0] ?? element);
}

/** All that reach an element of a document, also those that are turned off there. Reactive. */
export function reachingAt(project: Project, at: string, element: string): Reached[] {
  const { way, inBox } = wayTo(project, element);
  return numberingsReaching(project, element, ofTypeAt(project, at), inBox ? way[0] : null);
}

/** What each of those is called, by its id: as the list *Numbering* of the element has it, and so everywhere one of several is named. Reactive. */
export const namesAt = (project: Project, at: string, element: string): Map<string, string> =>
  namesOf(reachingAt(project, at, element).map(({ of }) => of));

/** Does something to a project as one step of undo. */
export function step(project: Project, does: () => void) {
  project.checkpoint();
  project.transact(does);
  project.checkpoint();
}

export const changeReached = (
  project: Project,
  at: string,
  { of, at: owner }: Pick<Reached, 'of' | 'at'>,
  change: Change,
) =>
  step(project, () => {
    if (owner === null) sayOfType(project, at, of.id, change);
    else project.changeNumbering(owner, of.id, change);
  });

export const elementName = (project: Project, id: string): string =>
  project.node(id)?.title || t('project-untitled');

/** What an element is called where it is one of several to choose from. */
export interface Named {
  value: string;
  label: string;
}

/** The elements that a numbering can belong to so that it reaches an element: that itself first, and those over it. */
export const canBelongTo = (project: Project, element: string): Named[] =>
  wayTo(project, element)
    .way.map((id) => ({ value: id, label: elementName(project, id) }))
    .reverse();

/** Which of them one belongs to, and how it is to belong to another: nothing of one of the document type. */
export function belongsOf(
  project: Project,
  element: string,
  { of, at }: Pick<Reached, 'of' | 'at'>,
) {
  if (at === null) return undefined;
  return {
    value: at,
    options: canBelongTo(project, element),
    onchange: (to: string) => step(project, () => project.moveNumbering(at, of.id, to)),
  };
}
