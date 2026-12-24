/**
 * Something said of a box for its page alone, whether it is taken or not, where such a thing is kept:
 * of one that was drawn there in the adjustment that it is; on a page laid by hand in the design that
 * the page has alone; else in an adjustment that goes with the first letter of the page. A page that
 * has neither a design of its own nor a letter says it for all pages like it.
 */

import type { BoxSaid, MapBox, PageMap, PageOf } from '$lib/api/pages';
import { asStep } from '$lib/document/design-paths';
import { sayDesignIn } from '$lib/document/designs';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { keepersOf, madeOf, targetOf, type Target } from '../adjusting';
import { optionChanged } from '../choosing/changing.svelte';
import { drawnOf, pathFor, sayOfDrawn } from '../drawn-boxes';
import type { Pages } from '../pages.svelte';
import { wayOf } from '../ways';

const NONE: ReadonlySet<string> = new Set();

/**
 * Whether a page is the only one of its design yet: what is said of a box on it is then of all that come to be, but for a
 * box of which something is said there alone already.
 */
export const isOnly = (pages: readonly PageOf[], map: PageMap): boolean =>
  !map.own && pages.filter(({ laid }) => laid?.design === map.design).length === 1;

/** What an adjustment of a box on its page is made at; nothing where the page is laid by hand, or has no letter. */
function hereOf(map: PageMap, box: MapBox): Target | null {
  if (map.own) return null;
  const { x, y, width, height } = box;
  return targetOf({ way: wayOf(map, box), map, there: { area: { x, y, width, height }, box } });
}

/**
 * What is said of a box of a design on this page alone, the surest last; nothing where it cannot be. It is
 * as it is now, also within a change that goes on.
 */
export function adjustedHere(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  asleep = NONE,
): Adjusted[] | null {
  const target = hereOf(map, box);
  if (!target) return null;
  const all = keepersOf(target, map, at).flatMap((id) => project.adjustmentsOf(id));
  const awake = all.filter((one) => !one.drawn && !asleep.has(one.id));
  return madeOf(target, awake, map);
}

/** The pages as they are, and the adjustments that do nothing on them, by their ids. */
export type AsMade = Pick<Pages, 'pages' | 'asleep'>;

/** Whoever calls it makes the step of undo. */
export function sayOfBoxHere(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  said: BoxSaid,
  { pages, asleep }: AsMade = { pages: [], asleep: NONE },
) {
  const drawn = drawnOf(project, box);
  if (drawn) return sayOfDrawn(project, at, drawn, said, map);
  const last = adjustedHere(project, at, map, box, asleep)?.at(-1);
  // What is said of an option of a choice that is changed is of all pages that it is of.
  const ofAll = optionChanged(project, at) || (!last && isOnly(pages, map));
  const target = ofAll ? null : hereOf(map, box);
  if (target) {
    const { element, from } = last ?? target;
    const now = Object.fromEntries(
      Object.entries({ ...last?.said, ...said }).filter(([, value]) => value !== undefined),
    );
    if (Object.keys(now).some((name) => name !== 'onPage'))
      project.adjust(element, { on: 'box', box: box.name, from, said: now }, last?.id);
    else if (last) project.letAdjustmentGo(element, last.id);
  } else if (box.path) {
    const path = pathFor(box.path, map.design);
    const each = Object.entries(said).map(([name, value]) => [`${path}/${asStep(name)}`, value]);
    sayDesignIn(project, at, Object.fromEntries(each));
  }
}
