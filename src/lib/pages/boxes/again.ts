/**
 * A box that is to be on every page like its own, where there is no page like that: the page was laid by hand and
 * does not come again (`PageLaid.noneLike`). It comes again from then on, together with the one that faces it where
 * that does so already: the core makes a page of it that comes again, and makes it on that itself (`again` in
 * `crates/pages/src/tell/laying.rs`), and the box is said on that. What else is on the page stays on it alone.
 */

import { pagesLay, type Laid } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { boxPath, holdElsewhere, type Carried } from '../drawn-boxes';
import { designPath, laying, writeLaid } from '../laying';

/** What has a page come again, and the design of the pages that do then; nothing where it cannot. */
export async function comesAgain(
  key: string,
  page: number,
): Promise<{ laid: Laid; design: string } | null> {
  const what = laying('again');
  const laid = await pagesLay(key, page, what);
  if (!laid || what.do !== 'again') return null;
  const design = `page-${what.id}`;
  return designPath(design) in laid.say ? { laid, design } : null;
}

/** Has the box be on all of those, and says which design has it. Whoever calls it makes the step of undo. */
export function holdOnAll(
  project: Project,
  at: string,
  { laid, design }: { laid: Laid; design: string },
  carried: Carried,
) {
  const name = 'drawn' in carried ? carried.drawn.box! : carried.name;
  project.transact(() => {
    writeLaid(project, at, laid);
    holdElsewhere(project, at, carried, at, boxPath(design, name));
  });
}
