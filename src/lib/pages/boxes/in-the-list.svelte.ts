/**
 * On which page an element has its box, as the list of documents says it
 * beside its name (sketch 18): `p. 4`. It is known only while the pages of
 * its document are shown, and they say it here; the list reads it here, and
 * knows nothing of pages.
 */

import { SvelteSet } from 'svelte/reactivity';
import type { PageOf } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { pagesTold } from './contained';

/** Pages that are shown, and what they tell. */
export interface Telling {
  readonly project: Project;
  readonly pages: readonly PageOf[];
  readonly boxed: Readonly<Record<string, readonly [number, number]>>;
}

const shown = new SvelteSet<Telling>();

/**
 * Has pages that are shown tell the list where elements have their boxes, as
 * long as the component that calls it is there: called as that is made.
 */
export function tellTheList(pages: Telling) {
  $effect(() => {
    shown.add(pages);
    return () => shown.delete(pages);
  });
}

/**
 * Where each element of a project has its box, by its id, as the pages that
 * are shown tell it; nothing while none of them are of that project.
 * Reactive: read in markup or in `$derived`.
 */
export function boxedPages(project: Project | null): ((id: string) => string | null) | null {
  if (!project) return null;
  const of = [...shown].filter((pages) => pages.project === project);
  if (!of.length) return null;
  return (id) => {
    for (const pages of of) {
      const told = pagesTold(pages.boxed, pages.pages, id);
      if (told) return told;
    }
    return null;
  };
}
