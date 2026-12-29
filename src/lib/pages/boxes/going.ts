/**
 * Boxes taken away from the page that they are on, and from that alone: one or several of it at once.
 *
 * - One that was drawn there goes as the adjustment that it is.
 * - Of a page that is laid by hand its own design says it.
 * - One of a design is taken out of the page, and can be put back in *Layers* (`on-pages.ts`).
 * - Where the page is the only one of its design yet, that says it, so that the next one has none of them either.
 * - Where it was the last box of its page with a text that goes on, those that came of that page go, and it is left as a
 *   page that comes again no more (`comesNoMore`).
 * - The box of the main text cannot be taken out so: what is said of a page goes with a letter of its text, which would
 *   go with that. The page is laid by hand for it, with all that it had but the boxes that go, and so stays where it was.
 *
 * Plain functions over the project and the map of a page; whoever calls what they give makes the step of undo.
 */

import { pagesLay, type Laid, type MapBox, type PageMap, type PageOf } from '$lib/api/pages';
import { asStep } from '$lib/project/model/design-paths';
import { sayDesignIn } from '$lib/document/designs';
import type { Adjusted } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';
import { keepersOf, madeOf, targetOf } from '../adjusting';
import { drawnOf, goneFrom, holdElsewhere, letBoxGo, letDrawnGo, pathFor } from '../drawn-boxes';
import { designPath, laying, writeLaid } from '../laying';
import { laidByHand } from './following';
import { adjustedHere } from './here';
import { boxSaidIn } from './in-design';
import { canTakeOut, takeOut } from './on-pages';

/**
 * Whether a page is there for the text in a box alone: it was added since that goes on, and no other box on it has
 * pages added. That box is not taken away from it, since the text would have the page made again.
 */
export const isForTextIn = (page: PageOf | undefined, map: PageMap, box: MapBox): boolean =>
  !!page?.laid?.added && !!box.adds && map.boxes.filter((one) => one.adds).length === 1;

/**
 * What is said for a page to come again no more as some boxes of it go from all pages like it, where none of those that
 * are left has it do so: it is there still, and what came of it goes. Nothing where another has, or where it
 * did not come again.
 */
export async function comesNoMore(
  key: string,
  page: PageOf | undefined,
  map: PageMap,
  boxes: readonly MapBox[],
): Promise<Laid | null> {
  const isLeft = (box: MapBox) => box.adds && !boxes.some(({ name }) => name === box.name);
  const has = boxes.some((box) => box.adds);
  if (page?.laid?.repeats !== 'one' || !has || map.boxes.some(isLeft)) return null;
  return pagesLay(key, map.number, laying('repeat', { repeats: 'not' }));
}

/** Of the page that boxes are taken away from: whether it can be laid by hand for that, and whether it is the only one of its design (`isOnly`). */
export interface Of {
  lays: boolean;
  only: boolean;
}

/** Whether some boxes of a page can be taken away from it alone. */
export function canGoHere(
  project: Project,
  at: string,
  map: PageMap,
  boxes: readonly MapBox[],
  { lays, only }: Of,
): boolean {
  const own = boxes.filter((box) => !box.drawn);
  if (!own.length || (map.own && map.design)) return true;
  if (only) return own.every((box) => !!box.path);
  if (own.some((box) => box.carries === 'text')) return lays && !!map.design;
  return own.every((box) => canTakeOut(project, at, map, box));
}

/** Whether a box that was drawn shows an image of a text, which goes on with that wherever it goes. */
const isOfImage = ({ said: { carries } }: Adjusted) =>
  !!carries && typeof carries === 'object' && 'figure' in carries;

/** What was adjusted of a page alone. */
function adjustedOfPage(project: Project, at: string, map: PageMap): Adjusted[] {
  const area = { x: 0, y: 0, width: 0, height: 0 };
  const target = targetOf({ way: { page: map.number }, map, there: { area } });
  if (!target) return [];
  const all = keepersOf(target, map, at).flatMap((id) => project.adjustmentsOf(id));
  return madeOf(target, all, map);
}

/** What is said with a letter of a page of where a box begins, ends, or is not (`on-pages.ts`). */
const marksOn = (project: Project, page: PageOf | undefined): Adjusted[] =>
  project
    .elementsOfPages()
    .flatMap((id) => project.adjustmentsOf(id))
    .filter((one) => !!one.box && !!one.said.here && !!page?.adjusted?.includes(one.id));

/**
 * What was said of a page alone, and of its boxes that stay, goes into its own design, where `path` says that: it went
 * with letters of the text, which goes on elsewhere. What goes with an image that was placed goes on with that. Where a
 * box begins or ends there, that is said with a letter that is on the page after this one from then on: so the page has
 * the one that begins as a box of its own, and the one that ends stops before the next.
 */
function staysHere(
  project: Project,
  at: string,
  map: PageMap,
  page: PageOf | undefined,
  stay: readonly MapBox[],
  path: string,
) {
  const boxPath = (name: string) => `${path}/boxes/${asStep(name)}`;
  for (const { id, element, said } of adjustedOfPage(project, at, map)) {
    const each = Object.entries(said).map(([name, value]) => [`${path}/${name}`, value]);
    project.letAdjustmentGo(element, id);
    sayDesignIn(project, at, Object.fromEntries(each));
  }
  const marks = marksOn(project, page);
  const begun = new Map<string, string>();
  for (const { box: name = '', from, said } of marks) {
    // What is said of the page by its number holds there still.
    const box = from && said.here === 'begins' && stay.find((one) => one.name === name);
    const own = box && map.design && boxSaidIn(project, at, map.design, name, map.left);
    if (!own) continue;
    // On the pages before the letter there is none of its name.
    begun.set(name, `b${newId().slice(0, 8)}`);
    // The page has it at whichever side of the spine it comes to stand.
    const { onFacing, ...rest } = own;
    const has = onFacing === 'left' || onFacing === 'right' ? rest : own;
    sayDesignIn(project, at, { [boxPath(begun.get(name)!)]: has });
  }
  for (const box of stay) {
    const drawn = drawnOf(project, box);
    for (const one of drawn ? [drawn] : (adjustedHere(project, at, map, box) ?? [])) {
      const { here, onPage, ...said } = one.said;
      // One that shows an element of the text begins where the text comes to that, and has no letter.
      const isKept = one.from || onPage || (one.element !== at && !isOfImage(one));
      if (!isKept || !Object.keys(said).length) continue;
      const there = boxPath(begun.get(box.name) ?? box.name);
      holdElsewhere(project, at, { drawn: { ...one, said } }, at, there);
      const goes = one.from ? { from: one.from, said: { here } } : { said: { here, onPage } };
      if (here) project.adjust(one.element, { on: 'box', box: box.name, ...goes }, one.id);
    }
  }
  for (const { box: name = '', id, element, from, said } of marks) {
    if (said.here === 'out') project.letAdjustmentGo(element, id);
    if (said.here === 'out' || said.here === 'stops')
      sayDesignIn(project, at, { [boxPath(name)]: null });
    if (from && said.here === 'ends')
      project.adjust(element, { on: 'box', box: name, from, said: { here: 'stops' } }, id);
  }
}

/**
 * Takes some boxes away from their page alone: gives what does it, as part of a change. `page` is what the pages tell of
 * it, and `key` what they are made under.
 */
export async function goingHere(
  project: Project,
  at: string,
  key: string,
  page: PageOf | undefined,
  map: PageMap,
  boxes: readonly MapBox[],
  { lays, only }: Of,
): Promise<() => void> {
  const own = boxes.filter((box) => !drawnOf(project, box));
  const { design } = map;
  const isOfAll = only && !map.own;
  const withText = !isOfAll && !map.own && own.some((box) => box.carries === 'text');
  const made = lays && withText ? await laidByHand(key, map) : null;
  const left = isOfAll ? await comesNoMore(key, page, map, boxes) : null;
  return () => {
    for (const box of boxes) {
      const drawn = drawnOf(project, box);
      if (drawn) letDrawnGo(project, drawn);
    }
    if (isOfAll) {
      if (left) writeLaid(project, at, left);
      for (const { path } of own) if (path) letBoxGo(project, at, pathFor(path, design));
    } else if (map.own && design)
      for (const { name } of own) sayDesignIn(project, at, goneFrom(project, at, design, name));
    else if (made?.laid) {
      const path = designPath(made.design);
      const gone = own.map(({ name }) => `${path}/boxes/${asStep(name)}`);
      const isOf = (said: string) => gone.some((one) => said === one || said.startsWith(`${one}/`));
      const say = Object.fromEntries(Object.entries(made.laid.say).filter(([said]) => !isOf(said)));
      writeLaid(project, at, { ...made.laid, say });
      const names = boxes.map((box) => box.name);
      const stay = map.boxes.filter((box) => !names.includes(box.name));
      staysHere(project, at, map, page, stay, path);
      for (const one of gone) letBoxGo(project, at, one);
    } else if (!withText) for (const box of own) takeOut(project, at, map, box);
  };
}
