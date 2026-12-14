/**
 * The text of a box, of which its boxes can be spoken of together (step 19):
 * the element it contains. On its own, since what can be adjusted asks it
 * and what that leads to must not ask it back.
 */

import type { MapBox } from '$lib/api/pages';

/** The element that a box contains; nothing of one that contains none. */
export const textOf = (box: MapBox | undefined): string | null =>
  box?.carries === 'element' && box.said ? box.said : null;
