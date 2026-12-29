/**
 * The numberings of a document type. They are in its design, `numberings/<id>/<setting>`, and hold for the whole document.
 * What the document says of one otherwise is said by its path, as all else that is said of a design, and can be let go of
 * again. The core tells which there are, with what is said laid in (`DesignShown.numberings`).
 *
 * What is here writes in the project and makes no step of undo: whoever calls it does.
 */

import type { Numbering } from '$lib/api/numberings';
import { asStep } from '$lib/project/model/design-paths';
import { designSaidIn, sayDesignIn } from '$lib/document/designs';
import { documents, heldAt, typesetAt } from '$lib/document/documents.svelte';
import { isSame, valueAt } from '$lib/project/model/laid';
import type { Project } from '$lib/project/model/project.svelte';
import type { Change } from './settings';

/** Those of the type of the document that an element is in, as the document has them. Reactive. */
export const ofTypeAt = (project: Project, at: string): readonly Numbering[] =>
  documents.shownAt(project, typesetAt(project, at))?.numberings ?? [];

const pathOf = (id: string) => `numberings/${asStep(id)}`;

/** The paths at which the document says something of one of them. */
const saidOf = (project: Project, at: string, id: string): string[] => {
  const path = pathOf(id);
  return Object.keys(designSaidIn(project, typesetAt(project, at))).filter(
    (one) => one === path || one.startsWith(`${path}/`),
  );
};

/** Whether the document has one of them otherwise than its type. */
export const isOtherwise = (project: Project, at: string, id: string): boolean =>
  saidOf(project, at, id).length > 0;

/** Has one of them be as in the type again. */
export const asInType = (project: Project, at: string, id: string) =>
  sayDesignIn(
    project,
    typesetAt(project, at),
    Object.fromEntries(saidOf(project, at, id).map((path) => [path, undefined])),
  );

/** Changes one of them for the document: what is as the type has it is said no more, and what the type says and is to be nothing is said to be that. */
export function sayOfType(project: Project, at: string, id: string, change: Change) {
  const holder = typesetAt(project, at);
  const design = heldAt(project, holder)?.design;
  const said = Object.entries(change).map(([name, value]): [string, unknown] => {
    const path = `${pathOf(id)}/${name}`;
    const typed = valueAt(design, path);
    if (isSame(value, typed)) return [path, undefined];
    if (value !== undefined) return [path, value];
    return [path, typed === undefined ? undefined : typeof typed === 'boolean' ? false : null];
  });
  sayDesignIn(project, holder, Object.fromEntries(said));
}
