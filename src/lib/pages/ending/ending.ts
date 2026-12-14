/**
 * Where a page ends, said by hand (step 21 of the typesetting anew, sketch
 * 28): an adjustment of a line, `said: { pageEnds: true }`, which ends the
 * page after that line wherever it comes to stand. It is asked in no
 * surroundings (`asked`), so it never sleeps for the words about it changing,
 * and it is kept apart from what else is said of the line, which is asked in
 * the surroundings it was said in. Plain functions over the project, tested
 * on their own.
 */

import type { PageMap } from '$lib/api/pages';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { madeOf, type Target } from '../adjusting';

/** What says of a line that the page ends after it. */
export const PAGE_ENDS = 'pageEnds';

/** Whether an adjustment says that the page ends after its line. */
export const endsThePage = (one: Pick<Adjusted, 'on' | 'said'>): boolean =>
  one.on === 'line' && one.said[PAGE_ENDS] === true;

/** Of a line that is taken, what says that the page ends after it. */
export function pageEndsAt(
  project: Project,
  target: Target | null,
  map: PageMap | undefined,
): Adjusted[] {
  if (target?.on !== 'line') return [];
  return madeOf(target, project.adjustedIn(target.element).filter(endsThePage), map);
}

/** Says that the page ends after a line, as part of a change. */
export function endPage(project: Project, target: Target) {
  if (target.on !== 'line' || !target.from || !target.to) return;
  const { element, from, to } = target;
  project.adjust(element, { on: 'line', from, to, said: { [PAGE_ENDS]: true } });
}

/** Lets go of what says that the page ends after a line, as part of a change. */
export function letPageEndGo(project: Project, all: readonly Adjusted[]) {
  project.transact(() => {
    for (const one of all) project.letAdjustmentGo(one.element, one.id);
  });
}
