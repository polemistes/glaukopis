/**
 * What the headings of a file become in the type that its document is to have:
 * by how deep they stand, a level as the type has them by default, the first
 * the first; or what the writer chose, another level, an other part, or no
 * level. What stands under one that was made another goes on from there, as it
 * does in a document (`levelByPlace` in `document/levels.ts`), so that what was
 * not chosen follows what was.
 */

import type { Levels } from '$lib/document/levels';
import type { DepthMade } from '$lib/project/model/import';

/** What is chosen for a depth whose headings are to be of no level. No id is empty. */
export const NO_LEVEL = '';

/** What a depth becomes: the id of a level or an other part, or {@link NO_LEVEL}; and whether it is so by its place. */
export interface Becomes {
  as: string;
  byPlace: boolean;
}

/**
 * What the first so many depths of headings become in a document with these
 * levels, the first first. `said` is what the writer chose, by the depth
 * counted from 1; what the document has not is as if it was not chosen.
 */
export function becomes(
  levels: Levels,
  depths: number,
  said: ReadonlyMap<number, string>,
): Becomes[] {
  const { levels: all } = levels;
  const index = (id: string | undefined) => all.findIndex((level) => level.id === id);
  let under = 0;
  return Array.from({ length: all.length ? depths : 0 }, (_, i): Becomes => {
    const own = said.get(i + 1);
    if (own === NO_LEVEL) return { as: NO_LEVEL, byPlace: false };
    const place = all[Math.min(under, all.length - 1)].id;
    const as = own !== undefined && levels.has(own) ? own : place;
    // Under an other part comes what comes under the level it is like, or else under where it stands.
    const at = index(as) >= 0 ? index(as) : index(levels.like(as));
    under = (at >= 0 ? at : under) + 1;
    return { as, byPlace: as === place };
  });
}

/** The same, as the elements are made of it: what is so by its place is not said of them. */
export const madeOf = (all: readonly Becomes[]): DepthMade[] =>
  all.map(({ as, byPlace }) => (as === NO_LEVEL ? 'none' : { as: byPlace ? null : as }));
