/** What the list *Numbering* of an element shows (`NumberingList.svelte`): its own, those from over it, and those of the document type. */

import type { Numbering } from '$lib/api/numberings';
import { t } from '$lib/i18n';
import { positionOf } from '$lib/project/model/numberings';
import type { Reached } from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import { elementName, reachingAt } from './changing';
import { numbersName } from './names';

export interface ListedNumbering extends Reached {
  /** It is turned off over this element, and can be turned on there alone. */
  offOver: boolean;
}

/** Some that come from one place: the element itself, one over it, or the document type. */
export interface ListedFrom {
  from: string | null;
  /** The words over them; nothing over those of the element itself. */
  heading: string | null;
  numberings: ListedNumbering[];
}

/** The numberings that reach an element of a document, those of its own first, then from the nearest over it on; and those of the type last. Reactive. */
export function listedAt(project: Project, at: string, element: string): ListedFrom[] {
  const offHere = new Set(project.node(element)?.numberingsOff);
  const all = reachingAt(project, at, element).map((one) => ({
    ...one,
    offOver: one.off && !offHere.has(one.of.id),
  }));
  const from = [...project.pathTo(element)].reverse();
  return [...from, null].flatMap((one) => {
    const numberings = all.filter((of) => of.at === one);
    if (!numberings.length && one !== element) return [];
    const heading =
      one === null
        ? t('numberings-of-type')
        : one === element
          ? null
          : t('documents-inherited-from', { name: elementName(project, one) });
    return [{ from: one, heading, numberings }];
  });
}

/** A numbering in a word or two, beside its name: what it numbers, where its name does not say it, and where its numbers stand. */
export const toldOf = (of: Numbering): string =>
  [
    ...(of.name?.trim() ? [numbersName(of.numbers)] : []),
    t(`numberings-position-${positionOf(of)}`),
  ].join(' · ');
