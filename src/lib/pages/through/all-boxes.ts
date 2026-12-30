/**
 * What holds for all the boxes that a text runs through: one place more where
 * what is said of a box that is taken can hold, beside *This page* and the
 * others, *All boxes of “The aurora”*. What is said there is said of each box
 * that contains that element, where each is kept: of one that was drawn on its
 * page, in the adjustment that it is; of one of the design, by its path, for
 * all pages that are made as its own, said in the document.
 *
 * Which boxes those are the core tells (`pagesBoxes`), with the maps of their
 * pages for where each is kept; `all-through.svelte.ts` has them while such a box
 * is taken, and `Adjusting` asks here what is said and says it.
 */

import type { MapBox, PageMap } from '$lib/api/pages';
import { designSaidIn, sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { pathsOfBox, settingsSaid } from '../boxes/in-design';
import { drawnBy, pathFor, sayOfDrawn } from '../drawn-boxes';

/** A box of a text, as far as it must be known to say something of it where it is kept. */
export interface Kept {
  page: number;
  name: string;
  /** It was drawn on its page alone: the adjustment of its name says all of it. */
  drawn?: boolean;
  /** Where the design says it for all pages like its own (`MapBox.path`). */
  path?: string;
  /** The design of its page, by its name. */
  design?: string;
  /** Nothing of the text has room there: it ends before. */
  empty?: boolean;
}

/** The boxes of the text of the box that is taken, as `all-through.svelte.ts` holds them, which the panel and `Adjusting` read. */
export interface BoxesOfText {
  /** Of an element, all boxes that contain it, in the order its text runs through them; empty before they are known. */
  readonly boxes: readonly Kept[];
  /** Which of the boxes of its text the box that is taken is, counted from one, and how many there are; nothing where there are not several. */
  readonly of: { number: number; count: number } | null;
  /** They are boxes that show the same image, and no text runs through them. */
  readonly ofImage: boolean;
  /** Asks for the boxes in the order the text is to run through them. */
  order(): void;
  /** Takes the box before the one that is taken, or the one after it, and shows its page. */
  go(way: -1 | 1): void;
}

/** A box on a page, as it is kept. */
export const keptOf = (map: Pick<PageMap, 'number' | 'design'>, box: MapBox): Kept => ({
  page: map.number,
  name: box.name,
  ...(box.drawn ? { drawn: true } : {}),
  ...(box.path ? { path: box.path } : {}),
  ...(map.design ? { design: map.design } : {}),
});

/** What the design is to say of a box for all pages like its own, each setting by its path. */
export const saidForAll = (
  project: Project,
  at: string,
  box: Kept,
  said: Readonly<Record<string, unknown>>,
  pages?: Record<string, unknown>,
) => (box.path ? settingsSaid(project, at, pathFor(box.path, box.design), said, false, pages) : {});

/** What is said of some settings of one box where it is kept, by their names. */
export function saidOf(
  project: Project,
  at: string,
  box: Kept,
  names: readonly string[],
): Record<string, unknown> {
  const all = designSaidIn(project, at);
  const byPath = saidForAll(
    project,
    at,
    box,
    Object.fromEntries(names.map((name) => [name, name])),
  );
  const said: Record<string, unknown> = box.drawn
    ? (drawnBy(project, box.name)?.said ?? {})
    : Object.fromEntries(
        Object.entries(byPath).flatMap(([path, name]) =>
          path in all ? [[name, all[path]]] : [],
        ) as [string, unknown][],
      );
  return Object.fromEntries(names.flatMap((name) => (name in said ? [[name, said[name]]] : [])));
}

/**
 * Says some settings of every box, each where it is kept: what is given as
 * undefined is said no more. Whoever calls it makes the step of undo.
 */
export function sayOfAll(
  project: Project,
  at: string,
  boxes: readonly Kept[],
  said: Record<string, unknown>,
) {
  const design: Record<string, unknown> = {};
  // The same box of a design may stand on several pages: it is said once.
  for (const box of eachOnce(boxes)) {
    if (box.drawn) {
      const drawn = drawnBy(project, box.name);
      if (drawn) sayOfDrawn(project, at, drawn, said);
      continue;
    }
    Object.assign(design, saidForAll(project, at, box, said));
  }
  if (Object.keys(design).length) sayDesignIn(project, at, design);
}

/** The boxes, each once: a box of a design is the same on every page that has it. */
export function eachOnce(boxes: readonly Kept[]): Kept[] {
  const seen = new Set<string>();
  return boxes.filter((box) => {
    const key = box.drawn
      ? `drawn ${box.name}`
      : pathsOfBox(pathFor(box.path ?? box.name, box.design)).both;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
