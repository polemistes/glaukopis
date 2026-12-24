/**
 * Something said of a box for its page alone, whether it is taken or not, where such a thing is kept:
 * of one that was drawn there in the adjustment that it is; on a page laid by hand in the design that
 * the page has alone; else in an adjustment that goes with the first letter of the page. A page that
 * has neither a design of its own nor a letter says it for all pages like it.
 */

import type { BoxSaid, MapBox, PageMap } from '$lib/api/pages';
import { asStep } from '$lib/document/design-paths';
import { sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { keepersOf, madeOf, targetOf } from '../adjusting';
import { drawnOf, pathFor, sayOfDrawn } from '../drawn-boxes';
import { wayOf } from '../ways';

/** `asleep` are the adjustments that do nothing on the pages as they are, by their ids. Whoever calls it makes the step of undo. */
export function sayOfBoxHere(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  said: BoxSaid,
  asleep: ReadonlySet<string> = new Set(),
) {
  const drawn = drawnOf(project, box);
  if (drawn) return sayOfDrawn(project, at, drawn, said, map);
  const { x, y, width, height } = box;
  const there = { area: { x, y, width, height }, box };
  const target = map.own ? null : targetOf({ way: wayOf(map, box), map, there });
  if (target) {
    const all = keepersOf(target, map).flatMap((id) => [...project.adjustedIn(id)]);
    const awake = all.filter((one) => !asleep.has(one.id));
    const last = madeOf(target, awake, map).at(-1);
    const { element, from } = last ?? target;
    const now = { ...last?.said, ...said };
    project.adjust(element, { on: 'box', box: box.name, from, said: now }, last?.id);
  } else if (box.path) {
    const path = pathFor(box.path, map.design);
    const each = Object.entries(said).map(([name, value]) => [`${path}/${asStep(name)}`, value]);
    sayDesignIn(project, at, Object.fromEntries(each));
  }
}
