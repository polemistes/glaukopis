/**
 * *Pages of its own* of an element: which element of a page is asked of, whether something is said
 * of its pages alone, and that let go of. That it is given them is worked out by the core (`pagesOf`
 * in `crates/pages/src/tell/laying.rs`): a first page and one that repeats, each made on what it
 * stands on. Without them its pages are those of every element like it, or of the document.
 */

import type { PageMap, PageOf } from '$lib/api/pages';
import { asStep } from '$lib/project/model/design-paths';
import { designSaidIn, sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { designPath } from '../laying';

/** Where it is said which pages an element has. */
const pathOf = (element: string) => `uses/${asStep(`#${element}`)}/`;

/**
 * The element of a page that can have pages of its own: that whose pages these are, or else the
 * first whose name stands on it, or the outermost whose text goes on there; never the document.
 */
export function elementOnPage(page: PageOf, map: PageMap | undefined, at: string): string | null {
  if (page.on) return page.on;
  const things = (map?.boxes ?? []).flatMap((box) => (box.carries === 'text' ? box.things : []));
  const named = things.find(
    ({ place }) =>
      place.element &&
      place.element !== at &&
      place.steps.length === 1 &&
      place.steps[0] === 'name',
  );
  return named?.place.element ?? map?.beginsIn?.findLast((id) => id !== at) ?? null;
}

export const hasOwnPages = (project: Project, at: string, element: string) =>
  Object.keys(designSaidIn(project, at)).some((path) => path.startsWith(pathOf(element)));

/** The names of the designs in a row of pages, as it is said: each by its name alone, or with whether it repeats. */
const named = (row: unknown): string[] =>
  (Array.isArray(row) ? row : [row]).flatMap((one) => {
    const name = typeof one === 'string' ? one : (one as { design?: unknown } | null)?.design;
    return typeof name === 'string' ? [name] : [];
  });

/** Lets go of the pages that an element has of its own, with the designs that only those had. */
export function letOwnPagesGo(project: Project, at: string, element: string) {
  const said = designSaidIn(project, at);
  const paths = Object.keys(said);
  const own = paths.filter((path) => path.startsWith(pathOf(element)));
  const designs = new Set(own.flatMap((path) => named(said[path])));
  // What another page has, or is made on, stays; and one may be made on another that goes with it.
  let left = paths.filter((path) => !own.includes(path));
  const isOf = (path: string, name: string) =>
    path === designPath(name) || path.startsWith(`${designPath(name)}/`);
  const names = [...designs].filter((name) => /^(design|page)-/.test(name));
  for (let gone = true; gone;) {
    const free = names.filter((name) => {
      const word = JSON.stringify(name);
      return !left.some((path) => !isOf(path, name) && JSON.stringify(said[path]).includes(word));
    });
    const rest = left.filter((path) => !free.some((name) => isOf(path, name)));
    gone = rest.length < left.length;
    left = rest;
  }
  const letGo = paths.filter((path) => !left.includes(path));
  sayDesignIn(project, at, Object.fromEntries(letGo.map((path) => [path, undefined])));
}
