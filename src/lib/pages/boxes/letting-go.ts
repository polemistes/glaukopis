/**
 * A box taken away: every box, an empty one, one that the type gave, and that
 * of the running text. Of one that was drawn on its page, that page; of one of
 * the design, all pages that have it by what is said at the place that is shown,
 * or this page alone, which is then laid by hand, or, where it cannot be, says
 * it of itself (`Adjusting.letBoxGo`). One step of undo. What it contained stays
 * where it is in the document, and is on no page; an image that was placed out
 * of its text stands in that again. It is done by *Delete* (`doing/actions.ts`).
 */

import type { MapBox } from '$lib/api/pages';
import type { Adjusting } from '../adjusting.svelte';
import { stepOf } from '../ways';

/** The box that is taken, where it can be taken away at the place that is shown. */
export function boxToLetGo(adjusting: Adjusting): MapBox | null {
  const now = adjusting.now;
  const box = now?.there?.box;
  if (!now || !box || stepOf(now.way) !== 'box') return null;
  if (now.drawn) return box;
  const place = adjusting.place;
  // Of this page alone: one that cannot be laid by hand says it of itself, of every box but the running text's.
  const laid = !!adjusting.about.pages[now.way.page - 1]?.laid;
  if (place?.at === 'here') return (now.map?.design && laid) || box.carries !== 'text' ? box : null;
  return box.path && place ? box : null;
}
