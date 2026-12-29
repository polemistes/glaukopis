/**
 * The design of a document as its pages are asked for with: the design that
 * its document type gave it, held with the type (`held-types.svelte.ts`),
 * and all that the writer says otherwise (`project/model/changing/designs.ts`):
 * for all its pages, by the element that is typeset; for what stands in one
 * element of it, by that; and at one place, by the element that has the place.
 *
 * What an element says of its own pages, as it is typeset by itself, is apart
 * from what holds within it on the pages of what is typeset over it: a chapter
 * has the one alone or in the book, and the other in the book alone. Which of
 * them is meant is told by whose pages it is said on (`designSaidIn`,
 * `sayDesignIn`).
 */

import type { DesignChanges, PagesRequest } from '$lib/api/pages';
import { kindsCarried } from '$lib/project/model/changing/passage-kinds';
import { kindsAt } from '$lib/project/model/document-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { heldBy, holderOf, isTypeset, type TypeHolder } from './documents.svelte';
import { kindsWithin } from '$lib/project/model/kinds-whole';

/** What of a request for pages says how they are made. */
export type DesignAsked = Pick<
  PagesRequest,
  'design' | 'changes' | 'within' | 'types' | 'kindsWithin' | 'adjusted'
>;

/**
 * What is said of the design at an element, on the pages of `at`, which is
 * typeset: at itself, of all of them; at one that stands in it, what holds
 * within that. Reactive, as what else is read of an element.
 */
export const designSaidIn = (project: Project, at: string, element = at): DesignChanges =>
  element === at ? project.designSaid(at) : project.withinSaid(element);

/**
 * Says something of the design at an element, on the pages of `at`, by its
 * path: what is nothing (`undefined`) is said no more. Whoever calls it makes
 * the step of undo.
 */
export function sayDesignIn(project: Project, at: string, changes: DesignChanges, element = at) {
  if (element === at) project.sayDesign(at, changes);
  else project.sayWithin(element, changes);
}

/** As much of a document as says which elements it is made of, whatever is sent of their texts. */
type Elements = {
  parts: { element?: string | null; sections: { element?: string | null }[] }[];
  sections: { element?: string | null }[];
  boxed?: { element?: string | null }[];
};

/** The elements that a document is made of, also those that only boxes show. */
function* elementsOf(document: Elements): Generator<string> {
  const all = [
    ...document.parts.flatMap((part) => [part, ...part.sections]),
    ...document.sections,
    ...(document.boxed ?? []),
  ];
  for (const { element } of all) if (element) yield element;
}

/** What a typeset element holds of a design, and says of its own pages. */
function ofOwnPages(project: Project, holder: TypeHolder): Pick<DesignAsked, 'design' | 'changes'> {
  const design = heldBy(project, holder)?.design;
  const said = project.designSaid(holder.holder);
  return {
    ...(design ? { design } : {}),
    ...(Object.keys(said).length ? { changes: [said] } : {}),
  };
}

/**
 * The design of the document that an element is in, which is that of the
 * nearest typeset one at or over it: the one its type gave it, and what is
 * said otherwise for all its pages. Without a design where the type is held
 * from before there were any, or is not held yet: the core then has the plain
 * one. What it reads is followed, where it is read in an effect.
 */
export function designOf(project: Project, at: string): Pick<DesignAsked, 'design' | 'changes'> {
  return ofOwnPages(project, holderOf(project, at));
}

/**
 * The same as it holds within an element on the pages of `at`: with what is
 * said within each that the element stands in there, and within itself.
 */
export function designWithin(
  project: Project,
  at: string,
  element: string,
): Pick<DesignAsked, 'design' | 'changes'> {
  const of = designOf(project, at);
  if (element === at) return of;
  const way = project.pathTo(element);
  const within = way
    .slice(way.indexOf(at) + 1)
    .map((id) => project.withinSaid(id))
    .filter((said) => Object.keys(said).length);
  return within.length ? { ...of, changes: [...(of.changes ?? []), ...within] } : of;
}

/** Some changes laid over others, as those of an element over those of what it stands in: what is asked to be so much more is so much more than what is under it. */
function laidOver(under: DesignChanges, over: DesignChanges): DesignChanges {
  const byOf = (value: unknown) => (value as { by?: unknown } | null | undefined)?.by;
  const out: Record<string, unknown> = { ...under };
  for (const [path, value] of Object.entries(over)) {
    const [was, by] = [out[path], byOf(value)];
    const before = typeof was === 'number' ? was : byOf(was);
    out[path] =
      typeof by === 'number' && typeof before === 'number'
        ? typeof was === 'number'
          ? before + by
          : { by: before + by }
        : value;
  }
  return out as DesignChanges;
}

/** What is said within an element of its text, and not of the pages that this is on. */
const ofText = (said: DesignChanges): DesignChanges =>
  Object.fromEntries(Object.entries(said).filter(([path]) => !/^(pages|uses)\//.test(path)));

/**
 * How the pages of the document of an element are to be made. It is read at
 * every making, and only the few elements that say something of their pages,
 * or are typeset themselves, are looked at.
 */
export function designAt(project: Project, at: string, document: Elements): DesignAsked {
  const within: Record<string, DesignChanges> = {};
  const types: NonNullable<DesignAsked['types']> = {};
  const brought: NonNullable<DesignAsked['kindsWithin']> = {};
  const adjusted: PagesRequest['adjusted'] = [];
  const saying = project.elementsOfPages();
  const typeset = project.documentElements().filter((id) => id !== at && isTypeset(project, id));
  if (saying.length || typeset.length) {
    const there = new Set([at, ...elementsOf(document)]);
    for (const id of saying.filter((id) => there.has(id)).sort()) {
      const said = id === at ? {} : project.withinSaid(id);
      if (Object.keys(said).length) within[id] = said;
      adjusted.push(...project.adjustedIn(id));
    }
    // What a box shows is a text of its own there, by itself: what it stands in in the document, as *Boxes*, is not over
    // it on the pages, and what holds within that is said with what holds within it.
    const inBoxes = new Set(document.boxed?.flatMap(({ element }) => element ?? []));
    const over = (id: string) => {
      const way = project.pathTo(id);
      return way.slice(way.indexOf(at) + 1, -1);
    };
    const alone = new Set([...inBoxes].filter((id) => !over(id).some((one) => inBoxes.has(one))));
    for (const id of saying.length ? alone : []) {
      const said = over(id).map((one) => ofText(project.withinSaid(one)));
      const all = [...said, within[id] ?? {}].reduce(laidOver);
      if (Object.keys(all).length) within[id] = all;
    }
    // One that a box shows is set by its own type there, and read by its own kinds.
    const kinds = kindsAt(project, at);
    for (const id of typeset.filter((id) => there.has(id)).sort()) {
      const own = kindsAt(project, id);
      types[id] = {
        ...ofOwnPages(project, holderOf(project, id)),
        ...(own === kinds ? {} : { kinds: kindsCarried(own) }),
      };
    }
    // In the text of the document it is as all else there, but for the kinds that the document has not: those are as it says them.
    for (const id of typeset.length ? [...Object.keys(types), ...alone] : []) {
      const more = kindsWithin(project, at, id, alone.has(id));
      if (more) brought[id] = more;
    }
  }
  return {
    ...designOf(project, at),
    ...(Object.keys(within).length ? { within } : {}),
    ...(Object.keys(types).length ? { types } : {}),
    ...(Object.keys(brought).length ? { kindsWithin: brought } : {}),
    ...(adjusted.length ? { adjusted } : {}),
  };
}
