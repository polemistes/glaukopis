/**
 * Whether a box that one page alone has follows the text, or is always on that page. It follows the text
 * where it is said with a letter of that, as one that is drawn beside a text is, and then comes to the page
 * that the letter comes to; it is always on its page where that is laid by hand, with a design of its own that
 * says all of the box (`laying.ts`). The one is turned into the other here, with all that is said of the box.
 * Whoever calls it makes the step of undo.
 */

import { pagesLay, type CarriesSaid, type Laid, type PageMap } from '$lib/api/pages';
import { asStep } from '$lib/project/model/design-paths';
import { sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { optionChanged } from '../choosing/changing.svelte';
import { goneFrom, keptBy, type Carried } from '../drawn-boxes';
import { designPath, laying, ownDesignIn, writeLaid } from '../laying';

/** What a box is kept by where it follows the text of its page; nothing where the page has no text beside it. */
function textBeside(project: Project, at: string, map: PageMap, { said, name }: Whole) {
  const others = { ...map, boxes: map.boxes.filter((box) => box.name !== name) };
  const by = keptBy(project, at, others, said.carries);
  return by.from ? by : null;
}

type Whole = Exclude<Carried, { drawn: unknown }>;

/** Whether a box can follow the text: it does, or there is a text beside it on its page. */
export const canFollow = (project: Project, at: string, map: PageMap, carried: Carried): boolean =>
  'drawn' in carried || !!textBeside(project, at, map, carried);

/** Has a box that a page laid by hand has follow the text beside it there. */
export function followText(project: Project, at: string, map: PageMap, box: Whole) {
  const by = textBeside(project, at, map, box);
  if (!by) return;
  project.transact(() => {
    sayDesignIn(project, at, goneFrom(project, at, box.design, box.name));
    project.adjust(by.element, {
      on: 'box',
      box: box.name,
      drawn: true,
      from: by.from,
      said: box.said,
    });
  });
}

/** The page of a box, counted from 1, as one that is laid by hand, where it is none yet: what is to be said for that, and the name of its design; nothing where it cannot be one. */
export async function laidByHand(
  key: string,
  map: PageMap,
): Promise<{ laid: Laid | null; design: string } | null> {
  if (map.own && map.design) return { laid: null, design: map.design };
  const what = laying('design', { name: map.design ?? '', every: false });
  const laid = map.design ? await pagesLay(key, map.number, what) : null;
  const design = laid && ownDesignIn(laid);
  return design ? { laid, design } : null;
}

/**
 * A page as a box is to be drawn on it: its map then, and what is to be done for that within the change that draws the
 * box. A page with no text has nothing that the box could go with, and is laid by hand first, since the box would
 * else be kept by the document, and stand on the first page (`keptBy`).
 */
export async function pageToDrawOn(
  project: Project,
  at: string,
  key: string,
  map: PageMap,
  carries?: CarriesSaid,
): Promise<{ map: PageMap; lay: () => void }> {
  const as = { map, lay: () => {} };
  if (map.own || map.number === 1 || optionChanged(project, at)) return as;
  const by = keptBy(project, at, map, carries);
  if (by.from || by.element !== at) return as;
  const page = await laidByHand(key, map);
  if (!page) return as;
  const lay = () => void (page.laid && writeLaid(project, at, page.laid));
  return { map: { ...map, own: true, design: page.design }, lay };
}

/** Has a box that follows the text always be on the page it is on now, in the design that this has alone. */
export function stayOnPage(
  project: Project,
  at: string,
  { drawn }: Extract<Carried, { drawn: unknown }>,
  { laid, design }: { laid: Laid | null; design: string },
) {
  project.transact(() => {
    if (laid) writeLaid(project, at, laid);
    project.letAdjustmentGo(drawn.element, drawn.id);
    const path = `${designPath(design)}/boxes/${asStep(drawn.box!)}`;
    sayDesignIn(project, at, { [path]: drawn.said });
  });
}
