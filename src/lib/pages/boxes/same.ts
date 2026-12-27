/**
 * A text that is put on several pages begins as *The same* on each, where all of it has room in its box; else, and where the
 * box has pages added for its text, it goes on from page to page. That is said once, as the text is put there, and is from then
 * on as the writer says it: nothing here changes it when the text grows.
 */

import type { BoxSaid, MapBox, Trouble } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { drawnOf } from '../drawn-boxes';
import { isPictureBox } from '../ways';

/** What a box says besides, with a text it is given: that it is the same on each page, where a design of many pages says it, by its name. */
export function sameOnMany(
  project: Project,
  at: string,
  box: MapBox,
  design: string | undefined,
): BoxSaid {
  const isSaid = box.same && !isPictureBox(box);
  if (isSaid || box.adds || box.byLine || drawnOf(project, box)) return {};
  return project.isOfMany(at, design ?? 'text', box.name) ? { same: true } : {};
}

/** The same of a box that one page alone has, as it is said of many: `whole` is whether all of its text has room in it. */
export function sameFromOne(said: BoxSaid, whole: boolean): BoxSaid {
  const { carries, adds } = said;
  const hasText =
    !!carries && typeof carries === 'object' && 'element' in carries && !!carries.element;
  return hasText && whole && !adds && !('same' in said) ? { ...said, same: true } : said;
}

/** What is asked of the pages for it. */
interface PagesMade {
  refresh(): Promise<void>;
  readonly trouble: readonly Trouble[];
}

/**
 * Whether an element that was there already has room in the box that it was just given as the same is known when the pages are
 * made with it. Where it has not, that is taken back and it is given anew to go on (`again`), and both are one step of undo.
 */
export async function goesOnWhereFull(
  project: Project,
  pages: PagesMade,
  name: string,
  again: () => void,
) {
  const { revision } = project;
  await pages.refresh();
  const isFull = pages.trouble.some((one) => one.kind === 'over' && one.box === name);
  // Where something else was done meanwhile that is no longer the last step.
  if (!isFull || project.revision !== revision) return;
  project.undo();
  again();
}
