/** Where numberings are started and stopped by hand at a paragraph that is parted in two. */

import type { NumberingsTurned } from '$lib/api/numberings';

/**
 * What each of the two parts of a paragraph has of the starts and the stops that were said at it (`NumberingsTurned`): what is
 * said from the paragraph on stays with its first letter, and what is said for after it with its last. So a paragraph that is
 * parted `isAtStart`, before all its words, leaves an empty one before it with nothing said, and one that is parted `isAtEnd`
 * has the empty one after it stand after the stop. In a paragraph with no words the cut is at its end.
 */
export function numberingsParted(
  numberings: NumberingsTurned | null,
  isAtStart: boolean,
  isAtEnd: boolean,
): [NumberingsTurned | null, NumberingsTurned | null] {
  const parts: [NumberingsTurned, NumberingsTurned] = [{}, {}];
  const [ofFirst, ofLast] = [isAtStart && !isAtEnd ? 1 : 0, isAtEnd ? 0 : 1];
  for (const [id, { from, after }] of Object.entries(numberings ?? {})) {
    if (from !== undefined) parts[ofFirst][id] = { from };
    if (after !== undefined) parts[ofLast][id] = { ...parts[ofLast][id], after };
  }
  const [first, second] = parts.map((part) => (Object.keys(part).length ? part : null));
  return [first, second];
}
