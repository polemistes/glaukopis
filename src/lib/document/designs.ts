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
import type { Project } from '$lib/project/model/project.svelte';
import { heldBy, holderOf, isTypeset, type TypeHolder } from './documents.svelte';

/** What of a request for pages says how they are made. */
export type DesignAsked = Pick<
  PagesRequest,
  'design' | 'changes' | 'within' | 'types' | 'adjusted'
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

/**
 * What Document properties says of the lines, as a change of a design: every
 * line of the pages has its number, or none has. It lies under all that is
 * said on the pages themselves.
 */
const linesSaid = (lineNumbers: boolean | undefined): DesignChanges =>
  lineNumbers === undefined
    ? {}
    : lineNumbers
      ? { 'lines/pages': true, 'lines/every': 1 }
      : { 'lines/pages': false };

/** As much of a document as says which elements it is made of, whatever is sent of their texts. */
type Elements = {
  parts: { element?: string | null; sections: { element?: string | null }[] }[];
  sections: { element?: string | null }[];
  boxed?: { element?: string | null }[];
};

/** The elements that a document is made of, also those that stand in it in the place of another, and those that only boxes show. */
function* elementsOf(document: Elements): Generator<string> {
  const all = [
    ...document.parts.flatMap((part) => [part, ...part.sections]),
    ...document.sections,
    ...(document.boxed ?? []),
  ];
  for (const { element } of all) if (element) yield element;
}

/** What a typeset element holds of a design, and says of its own pages, with what is said of their lines under that. */
function ofOwnPages(
  project: Project,
  holder: TypeHolder,
  lineNumbers: boolean | undefined,
): Pick<DesignAsked, 'design' | 'changes'> {
  const design = heldBy(project, holder)?.design;
  const changes = [linesSaid(lineNumbers), project.designSaid(holder.holder)].filter(
    (said) => Object.keys(said).length,
  );
  return { ...(design ? { design } : {}), ...(changes.length ? { changes } : {}) };
}

/**
 * The design of the document that an element is in, which is that of the
 * nearest typeset one at or over it: the one its type gave it, and what is
 * said otherwise for all its pages. Without a design where the type is held
 * from before there were any, or is not held yet: the core then has the plain
 * one. What it reads is followed, where it is read in an effect.
 */
export function designOf(project: Project, at: string): Pick<DesignAsked, 'design' | 'changes'> {
  const holder = holderOf(project, at);
  return ofOwnPages(project, holder, project.documentOf(holder.holder).settings.lineNumbers);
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
  // One that stands there in the place of another is under nothing of it.
  const under = way.includes(at) ? way.slice(way.indexOf(at) + 1) : [element];
  const within = under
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
    for (const id of saying.length ? inBoxes : []) {
      const way = project.pathTo(id);
      const over = way.slice(way.indexOf(at) + 1, -1);
      if (over.some((one) => inBoxes.has(one))) continue;
      const said = over.map((one) => ofText(project.withinSaid(one)));
      const all = [...said, within[id] ?? {}].reduce(laidOver);
      if (Object.keys(all).length) within[id] = all;
    }
    // One that a box shows is set by its own type there. Of its lines only what it says itself: what the
    // document it stands in says of its own is of its own text.
    for (const id of typeset.filter((id) => there.has(id)).sort())
      types[id] = ofOwnPages(
        project,
        holderOf(project, id),
        project.node(id)?.document.lineNumbers,
      );
  }
  return {
    ...designOf(project, at),
    ...(Object.keys(within).length ? { within } : {}),
    ...(Object.keys(types).length ? { types } : {}),
    ...(adjusted.length ? { adjusted } : {}),
  };
}
