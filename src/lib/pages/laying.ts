/**
 * Pages laid one by one, by hand: a page added, its boxes copied to a new one, taken
 * away, moved, given another design, a design made of it. What that comes to is
 * worked out by the core as changes of the design (`pagesLay`,
 * `crates/pages/src/tell/laying.rs`), and written here as the writer's own, on the
 * element whose design it is, as one step of undo.
 *
 * **A page that is laid by hand has a design of its own** (`PageLaid.own`):
 * what is said of that page alone is said there, by its path
 * `pages/<its design>/…`, and not as an adjustment that goes with a letter,
 * since such a page may hold nothing but boxes, whose letters move where
 * those do (`saidAlone`).
 */

import { pagesLay, type Laid, type Laying, type PageLaid } from '$lib/api/pages';
import { asStep } from '$lib/document/design-paths';
import { designSaidIn, sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';

/** The path of a design of pages, as the core escapes a name in a path. */
export const designPath = (name: string) => `pages/${asStep(name)}`;

/**
 * Writes what the core worked out into the design of the pages of `at`, or to
 * hold in one element on them where that is given: all that is said of the
 * designs of pages that are let go first, then what is said. Whoever calls it
 * makes the step of undo.
 */
export function writeLaid(project: Project, at: string, laid: Laid, element = at) {
  const said = designSaidIn(project, at, element);
  const changes: Record<string, unknown> = {};
  for (const name of laid.letGo ?? []) {
    const path = designPath(name);
    for (const one of Object.keys(said))
      if (one === path || one.startsWith(path + '/')) changes[one] = undefined;
  }
  Object.assign(changes, laid.say);
  sayDesignIn(project, at, changes, element);
}

/** A laying, with a new id for what it makes where it makes something. */
export function laying(
  what: 'after' | 'before' | 'copy' | 'away' | 'make' | 'design',
  more: { name?: string; every?: boolean } = {},
): Laying {
  const id = newId().replace(/[^A-Za-z0-9_-]/g, '');
  switch (what) {
    case 'after':
    case 'before':
    case 'copy':
      return { do: what, id };
    case 'away':
      return { do: 'away' };
    case 'make':
      return { do: 'make', id, name: more.name ?? '' };
    case 'design':
      return { do: 'design', id, name: more.name ?? 'text', every: more.every ?? false };
  }
}

/**
 * Does something to a page, counted from 1, of the pages made under a key:
 * asks the core what it comes to, and writes that as one step of undo.
 * Says on which page it is to be seen, or nothing where it could not be done.
 */
export async function layPage(
  project: Project,
  at: string,
  key: string,
  page: number,
  what: Laying,
): Promise<number | null> {
  const laid = await pagesLay(key, page, what);
  if (!laid) return null;
  project.checkpoint();
  project.transact(() => writeLaid(project, at, laid));
  project.checkpoint();
  return laid.page;
}

/** Where something said of a page alone is said where that page is laid by hand: in its own design, by this path, or nowhere. */
export function saidAlone(laid: PageLaid | undefined, rest: string): string | null {
  return laid?.own ? `${designPath(laid.design)}/${rest}` : null;
}
