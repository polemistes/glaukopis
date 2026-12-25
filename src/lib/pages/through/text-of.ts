/**
 * The text of a box, of which its boxes can be spoken of together: the element
 * it contains. On its own, since what can be adjusted asks it and what that
 * leads to must not ask it back.
 */

import type { MapBox } from '$lib/api/pages';
import { isPictureBox } from '../ways';

/** The element that a box contains; nothing of one that contains none. */
export const textOf = (box: MapBox | undefined): string | null =>
  box?.carries === 'element' && box.said ? box.said : null;

/** Whether the text of a box can go on on more pages: that of the document, or of an element, which is not the same on each. */
export const hasPages = (box: MapBox | undefined): box is MapBox =>
  !!box &&
  !box.same &&
  !box.byLine &&
  !isPictureBox(box) &&
  (box.carries === 'text' || !!textOf(box));
