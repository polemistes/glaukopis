/**
 * What stands in the lines of a text, each with where it stands: the way to its paragraph and how far into that, as the
 * pages know a place (`api/pages.ts`). Read of the blocks of a text (`text.ts`), by which the core counts too.
 */

import type { Spot, Step } from '$lib/api/pages';
import type { Block, Inline, InlinePlace } from '$lib/api/text';
import { paragraphsOf } from './numberings';

/** A place in a text of an element. */
export type InText = Pick<Spot, 'steps' | 'at'>;

/** How long something in a line is: words by their letters, and all else one. */
export const longOf = (i: Inline): number => (i.kind === 'text' ? i.text.length : 1);

/** What stands in a line, each with how far into it. */
export function* inLine(content: readonly Inline[]): Generator<{ i: Inline; at: number }> {
  let at = 0;
  for (const i of content) {
    yield { i, at };
    at += longOf(i);
  }
}

/** Something found once in a text, and kept for as long as that is as it was. */
function once<T>(find: (blocks: readonly Block[]) => T): (blocks: readonly Block[]) => T {
  const known = new WeakMap<readonly Block[], T>();
  return (blocks) => {
    let found = known.get(blocks);
    if (found === undefined) known.set(blocks, (found = find(blocks)));
    return found;
  };
}

/** A number that the writer put at a place in a text. */
export interface PlaceHere extends InText {
  place: InlinePlace;
}

/** The numbers at places in a text, in the order they stand in: that in which an editor and a drawn text have them too. */
export const placesIn = once((blocks): readonly PlaceHere[] => {
  const out: PlaceHere[] = [];
  for (const { p, steps } of paragraphsOf(blocks))
    for (const { i, at } of inLine(p.content))
      if (i.kind === 'place') out.push({ place: i, steps, at });
  return out;
});

/** Where the words begin that are made a target, by the ids of those; the first of two that have the same. */
export const targetsIn = once((blocks): ReadonlyMap<string, InText> => {
  const out = new Map<string, InText>();
  const look = (content: readonly Inline[], steps: Step[]) => {
    for (const { i, at } of inLine(content)) {
      const target = 'marks' in i ? i.marks?.target : null;
      const id = target && typeof target === 'object' ? target.id : null;
      if (typeof id === 'string' && id && !out.has(id)) out.set(id, { steps, at });
      if (i.kind === 'footnote') look(i.content, [...steps, { note: at }]);
    }
  };
  for (const { p, steps } of paragraphsOf(blocks)) look(p.content, steps);
  return out;
});
