/**
 * *Add pages* of a box: for as long as its text has more to come the program adds another page like the one it is
 * on, with all that is on that; alone, or with the one that faces it. So it is a box that has pages come, and a page
 * without one is there once (`BoxDesign::adds` in `crates/pages/src/read/sheet.rs`). What that comes to is worked out by
 * the core (`repeat` in `crates/pages/src/tell/laying.rs`); a box that its page alone has is said in the design of the
 * pages that come, since it is to be on each of them.
 */

import { pagesLay, type MapBox, type PageMap, type PageOf } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { aloneOf, boxPath, drawnOf, holdElsewhere, type Carried } from '../drawn-boxes';
import { designPath, laying, letAloneGo, writeLaid } from '../laying';
import { hasPages } from '../through/text-of';

export type Adds = 'not' | 'one' | 'two';

/** What a box has added: no page where its page comes for another box alone. */
export const addsNow = (page: PageOf | undefined, box: MapBox): Adds =>
  (box.adds && page?.laid?.repeats) || 'not';

/** What is said of a box so that pages are added for its text: they are where it says nothing. */
export const adding = (carried: Carried): Carried =>
  'drawn' in carried
    ? { drawn: { ...carried.drawn, said: { ...carried.drawn.said, adds: undefined } } }
    : { ...carried, said: { ...carried.said, adds: undefined } };

/**
 * Has pages added for a box, or none: gives what does it, as part of a change; nothing where it cannot be. Where they
 * are to come with the page that faces it, `faces` is the map of that: its texts go on together with this one.
 */
export async function addPages(
  project: Project,
  at: string,
  key: string,
  pages: readonly PageOf[],
  map: PageMap,
  box: MapBox,
  repeats: Adds,
  faces: PageMap | null = null,
): Promise<(() => void) | null> {
  const what = laying('repeat', { name: box.name, repeats });
  const laid = await pagesLay(key, map.number, what);
  if (!laid) return null;
  // The page is given a design of its own where the box was drawn on it, and so is the one that faces it.
  const made = 'id' in what ? `page-${what.id}` : '';
  const isMade = (name: string) => designPath(name) in laid.say;
  const page = pages[map.number - 1]?.laid;
  const alone = aloneOf(project, at, map, box);
  // One page of those that come already may have it alone: it is then said of what they are all made by.
  const isOfOne = !!alone && ('drawn' in alone || !!page?.repeats);
  const design = isMade(made) ? made : map.own ? (page?.based ?? 'text') : map.design;
  const besides = isMade(`${made}-2`) ? (faces?.boxes.filter(hasPages) ?? []) : [];
  return () => {
    writeLaid(project, at, laid);
    letAloneGo(project, laid, pages);
    if (isOfOne && design) holdElsewhere(project, at, adding(alone), at, boxPath(design, box.name));
    for (const one of besides) {
      const drawn = drawnOf(project, one);
      const path = boxPath(`${made}-2`, one.name);
      if (drawn) holdElsewhere(project, at, adding({ drawn }), at, path);
    }
  };
}
