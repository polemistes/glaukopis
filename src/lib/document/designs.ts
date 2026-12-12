/**
 * The design of a document as its pages are asked for with: the design that
 * its document type gave it, held with the type (`held-types.svelte.ts`),
 * and all that the writer says otherwise (`project/model/changing/designs.ts`):
 * for the whole document, by the element whose type it is, those between
 * that and the document, and the document; for what stands in one element of
 * it, by that; and at one place, by the element that has the place. All of it
 * stands with its element, so that an article within a collection has its own.
 */

import type { LeanDocument } from '$lib/api/documents';
import type { DesignChanges, PagesRequest } from '$lib/api/pages';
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

/** The elements that a document is made of, also those that stand in it in the place of another. */
function* elementsOf(document: LeanDocument): Generator<string> {
  const all = [...document.parts.flatMap((part) => [part, ...part.sections]), ...document.sections];
  for (const { element } of all) if (element) yield element;
}

/**
 * How the pages of the document of an element are to be made. Without a
 * design where the type is held from before there were any, or is not held
 * yet: the core then has the plain one. It is read at every making, and only
 * the few elements that say something of their pages are looked at.
 */
export function designAt(project: Project, at: string, document: LeanDocument): DesignAsked {
  const holder = holderOf(project, at);
  const design = heldBy(project, holder)?.design;
  const way = project.pathTo(at);
  const changes = way
    .slice(way.indexOf(holder.holder))
    .map((id) => project.designSaid(id))
    .filter((said) => Object.keys(said).length);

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
    ...(design ? { design } : {}),
    ...(changes.length ? { changes } : {}),
    ...(Object.keys(within).length ? { within } : {}),
    ...(adjusted.length ? { adjusted } : {}),
  };
}
