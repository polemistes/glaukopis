/**
 * Links between snippets (`docs/plans/the-notebook.md`, stage 2): the same
 * thing as an association of a project, kept under `links` as a project
 * keeps them (`project/model/changing/links.ts`), with `from`, `to`, its
 * words, arrow and colour. One for a pair of snippets, whichever way it was
 * drawn; none from a snippet to itself. A link ends at a snippet or at a
 * stack (`stacks.ts`), and the ids of both are ids of the one kind. What changes a link once it is made is
 * the project's own, taken in as it is. These are methods of `Notebook`,
 * which takes them in (see there).
 */

import * as Y from 'yjs';
import { linkLookChanges, makeLink, readLink } from '$lib/project/model/changing/links';
import type { LinkRecord } from '$lib/project/model/types';
import type { Notebook } from './notebook.svelte';

/** The links the document holds between snippets and stacks that are there, by their ids. */
export function linksOf(
  yLinks: Y.Map<Y.Map<unknown>>,
  ySnippets: { has(id: string): boolean },
  yStacks: { has(id: string): boolean } = { has: () => false },
): LinkRecord[] {
  const there = (id: string) => ySnippets.has(id) || yStacks.has(id);
  const list: LinkRecord[] = [];
  for (const [id, l] of yLinks) {
    if (!(l instanceof Y.Map)) continue;
    const link = readLink(id, l);
    if (link && there(link.from) && there(link.to)) list.push(link);
  }
  return list.sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** The ids of the links of the document that end at one of the snippets or stacks, read or not. */
export function linksTouching(yLinks: Y.Map<Y.Map<unknown>>, ends: Set<string>): string[] {
  const out: string[] = [];
  for (const [id, l] of yLinks) {
    if (!(l instanceof Y.Map)) continue;
    if (ends.has(l.get('from') as string) || ends.has(l.get('to') as string)) out.push(id);
  }
  return out.sort();
}

export const snippetLinkChanges = {
  /** Links two snippets or stacks. Gives the id of the link, or of the one that was there, whichever way it was drawn; none to itself or to one that is not there. */
  addLink(this: Notebook, from: string, to: string): string | null {
    const there = (id: string) => this.ySnippets.has(id) || this.yStacks.has(id);
    if (from === to || !there(from) || !there(to)) return null;
    const made = this.links.find(
      (l) => (l.from === from && l.to === to) || (l.from === to && l.to === from),
    );
    if (made) return made.id;
    return this.transact(() => makeLink(this, from, to));
  },

  /** The links of a snippet or a stack, either way. */
  linksAt(this: Notebook, id: string): LinkRecord[] {
    return this.links.filter((l) => l.from === id || l.to === id);
  },

  ...linkLookChanges,
};
