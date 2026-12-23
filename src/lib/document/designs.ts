/**
 * The design of a document as its pages are asked for with: the design that
 * its document type gave it, held with the type (`held-types.svelte.ts`),
 * and all that the writer says otherwise (`project/model/changing/designs.ts`):
 * for the whole document, by the element whose type it is, those between
 * that and the document, and the document; for what stands in one element of
 * it, by that; and at one place, by the element that has the place. All of it
 * stands with its element, so that an article within a collection has its own.
 */

import type { DesignChanges, PagesRequest } from '$lib/api/pages';
import type { Labelled } from '$lib/project/model/schema';
import type { Project } from '$lib/project/model/project.svelte';
import { heldBy, holderOf } from './documents.svelte';

/** What of a request for pages says how they are made. */
export type DesignAsked = Pick<PagesRequest, 'design' | 'changes' | 'within' | 'adjusted'>;

/**
 * Whether what an element says of a design is of one of its own, and not of
 * that of the document it stands in: it says a type, or holds one.
 */
export const hasDesignOfItsOwn = (project: Project, id: string): boolean => {
  const node = project.node(id);
  return !!node && (!!node.document.template || !!node.heldType);
};

/**
 * What a document says of its lines in Document properties, as a change of
 * its design: every line of its pages has its number, or none has. It lies
 * under all that is said on the pages themselves.
 */
function linesSaid(project: Project, at: string): DesignChanges {
  const { lineNumbers } = project.documentOf(at).settings;
  if (lineNumbers === undefined) return {};
  return lineNumbers ? { 'lines/pages': true, 'lines/every': 1 } : { 'lines/pages': false };
}

/** As much of a document as says which elements it is made of, whatever is sent of their texts. */
type Elements = {
  parts: { element?: string | null; sections: { element?: string | null }[] }[];
  sections: { element?: string | null }[];
};

/** The elements that a document is made of, also those that stand in it in the place of another. */
function* elementsOf(document: Elements): Generator<string> {
  const all = [...document.parts.flatMap((part) => [part, ...part.sections]), ...document.sections];
  for (const { element } of all) if (element) yield element;
}

/**
 * The design of the document of an element: the one its type gave it, and
 * what is said otherwise for the whole document. Without a design where the
 * type is held from before there were any, or is not held yet: the core then
 * has the plain one. What it reads is followed, where it is read in an effect.
 */
export function designOf(project: Project, at: string): Pick<DesignAsked, 'design' | 'changes'> {
  const holder = holderOf(project, at);
  const design = heldBy(project, holder)?.design;
  const way = project.pathTo(at);
  const changes = [
    linesSaid(project, at),
    ...way.slice(way.indexOf(holder.holder)).map((id) => project.designSaid(id)),
  ].filter((said) => Object.keys(said).length);
  return { ...(design ? { design } : {}), ...(changes.length ? { changes } : {}) };
}

/**
 * How the pages of the document of an element are to be made. It is read at
 * every making, and only the few elements that say something of their pages are looked at.
 */
export function designAt(project: Project, at: string, document: Elements): DesignAsked {
  const within: Record<string, DesignChanges> = {};
  const adjusted: PagesRequest['adjusted'] = [];
  const saying = project.elementsOfPages();
  if (saying.length) {
    const there = new Set([at, ...elementsOf(document)]);
    for (const id of saying.filter((id) => there.has(id)).sort()) {
      const said = project.designSaid(id);
      if (id !== at && Object.keys(said).length && !hasDesignOfItsOwn(project, id))
        within[id] = said;
      adjusted.push(...project.adjustedIn(id));
    }
  }
  return {
    ...designOf(project, at),
    ...(Object.keys(within).length ? { within } : {}),
    ...(adjusted.length ? { adjusted } : {}),
  };
}

/**
 * The label of all images, all tables and all formulas of the document of an
 * element that say none of their own, as the design has them with what is
 * said of it (`labels/figure` and the others); empty for none, as every type
 * has it. It is of the whole document, and nothing within one element says it.
 */
export function labelsAt(project: Project, at: string): Record<Labelled, string> {
  const { design, changes } = designOf(project, at);
  const held = (design?.labels ?? {}) as Record<string, unknown>;
  const of = (kind: Labelled): string => {
    let value = held[kind];
    for (const said of changes ?? []) if (`labels/${kind}` in said) value = said[`labels/${kind}`];
    return typeof value === 'string' ? value : '';
  };
  return { figure: of('figure'), table: of('table'), equation: of('equation') };
}
