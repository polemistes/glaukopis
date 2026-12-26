/**
 * A text that goes on in another box (*Go on in another box*): what of a box can go on, in which of the
 * boxes of a page it can, and what is said for it to do so. A text goes forward through the pages and
 * never back. It goes on in a box that contains nothing, which then contains it, or in the first box of
 * another text, whose boxes then all have this one; in a box of its own on the same page it comes there
 * next. Its boxes on a page are gone through in the order that each says (`textOrder`), so where there
 * are several on the page that it goes on in, each says its own. What is said of the text itself, its
 * style and whether its name is printed, all of its boxes say alike, so the one it goes on in says it too.
 * Plain functions over the map of a page
 * and the project, tested on their own; `going-on.svelte.ts` holds what goes on while a box is asked for.
 */

import type { BoxOn, BoxSaid, CarriesSaid, MapBox, PageMap } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { adjustedHere, sayOfBoxHere, type AsMade } from '../boxes/here';
import { boxSaidIn } from '../boxes/in-design';
import { drawBox, drawnOf } from '../drawn-boxes';
import { isOpen } from '../shapes/runs';
import { isPictureBox } from '../ways';
import { eachOnce, sayOfAll, type Kept } from './all-boxes';

/** The box that a text goes on from, and which text that is. */
export interface From {
  page: number;
  name: string;
  carries: CarriesSaid;
  /** What it says of the text in it (`textSaid`). */
  text?: BoxSaid;
}

/** What a box says of the text in it, and every box of the text alike. */
const OF_TEXT = ['style', 'textStyle', 'heading', 'anew'] as const;
/** The same of one box: what it does not say is given as undefined. */
export function textSaid(project: Project, at: string, map: PageMap, box: MapBox): BoxSaid {
  const { design, left } = map;
  const said =
    drawnOf(project, box)?.said ??
    (design ? boxSaidIn(project, at, design, box.name, left) : null) ??
    {};
  return Object.fromEntries(OF_TEXT.map((name) => [name, said[name]]));
}
/** What a box is to say to have another text as that is said elsewhere: where a design has it otherwise, that it is as usual. */
function asText(text: BoxSaid, own: BoxSaid): BoxSaid {
  const usual: BoxSaid = { textStyle: null, heading: false, anew: true };
  return Object.fromEntries(
    OF_TEXT.map((name) => [
      name,
      text[name] ?? (own[name] === undefined ? undefined : usual[name]),
    ]),
  );
}

/**
 * What of a box goes on in another: its text. Nothing of an image, of what is the same on every page,
 * of a box that each line has one of, and of one that contains nothing.
 */
export function goesOn(box: MapBox | undefined): CarriesSaid | null {
  if (!box || box.same || box.byLine || isPictureBox(box)) return null;
  if (box.carries === 'element') return box.said ? { element: box.said } : null;
  return box.carries === 'text' || box.carries === 'notes' ? box.carries : null;
}

/** Whether a box has a text. */
export const hasText = (box: MapBox, text: CarriesSaid): boolean => {
  const own = goesOn(box);
  if (!own || typeof own === 'string' || typeof text === 'string') return own === text;
  return 'element' in own && 'element' in text && own.element === text.element;
};

/** So wide and so high a box is at least that a text can go on in, in points: a line that was drawn is none. */
const LEAST = 6;

/** The boxes of a page that a text can go on in; `first` is the first box of another text, by its element. */
export function openOn(
  map: PageMap,
  from: From,
  first: (element: string) => Pick<BoxOn, 'page' | 'name'> | undefined,
): MapBox[] {
  if (map.number < from.page) return [];
  const same = map.number === from.page;
  return map.boxes.filter((box) => {
    if (box.byLine || box.same || (same && box.name === from.name)) return false;
    if (box.waits) return true;
    if (box.carries === 'nothing')
      return !isOpen(box.shape) && box.width >= LEAST && box.height >= LEAST;
    if (hasText(box, from.carries)) return same;
    const other = box.carries === 'element' && goesOn(box) && box.said ? first(box.said) : null;
    return !!other && other.page === map.number && other.name === box.name;
  });
}

/** The order of the boxes of a text on a page, by their names, once it goes on in some of them right after another; or first there, where that is on a page before. */
export function orderAfter(
  now: readonly string[],
  from: string | null,
  to: readonly string[],
): string[] {
  const others = now.filter((name) => !to.includes(name));
  const at = from === null ? 0 : others.indexOf(from) + 1;
  return [...others.slice(0, at), ...to, ...others.slice(at)];
}

/**
 * Has a text go on in a box of a page: in that alone, or, where it is the first of another text, in all
 * boxes that has (`others`, in their order). `now` are the boxes on that page that the text goes through
 * already, in its order: where there are several there then, each says for that page alone where it
 * comes. Whoever calls it makes the step of undo.
 */
export function goOnIn(
  project: Project,
  at: string,
  from: From,
  to: { map: PageMap; box: MapBox; now: readonly string[]; others?: readonly Kept[] },
  pages?: AsMade,
) {
  const { map, box, now, others = [] } = to;
  const { carries, text = {} } = from;
  const own = hasText(box, carries);
  const theirs = own ? [] : others;
  // Those that every page like theirs has are said there, and those drawn on other pages where they are kept.
  const elsewhere = theirs.filter((one) => !one.drawn || one.page !== map.number);
  sayOfAll(project, at, eachOnce(elsewhere), { carries, ...text });
  const here = theirs.filter((one) => one.page === map.number).map((one) => one.name);
  const come = here.length ? here : [box.name];
  const order = orderAfter(now, map.number === from.page ? from.name : null, come);
  // On this page each is said once, since what is said of one that was drawn is read as it was before the change.
  order.forEach((name, i) => {
    const there = map.boxes.find((one) => one.name === name);
    if (!there) return;
    const isSaid = elsewhere.some((one) => one.page === map.number && one.name === name);
    // What was said of this page alone would hold here still.
    const again = () =>
      adjustedHere(project, at, map, there, pages?.asleep)?.some((one) => 'carries' in one.said);
    const said: BoxSaid = {
      ...(!own && come.includes(name) && (!isSaid || again())
        ? { carries, ...(there.drawn ? text : asText(text, textSaid(project, at, map, there))) }
        : {}),
      ...(order.length > 1 ? { textOrder: i + 1 } : {}),
    };
    if (Object.keys(said).length) sayOfBoxHere(project, at, map, there, said, pages);
  });
}

/** Has a text go on in a new box, drawn on a page with what is said of it (`drawn`). Gives its name; nothing where it could not be kept. */
export function goOnDrawn(
  project: Project,
  at: string,
  from: From,
  { map, drawn, now }: { map: PageMap; drawn: BoxSaid; now: readonly string[] },
  pages?: AsMade,
): string | null {
  const NEW = '';
  const order = orderAfter(now, map.number === from.page ? from.name : null, [NEW]);
  const comes = (name: string) => (order.length > 1 ? { textOrder: order.indexOf(name) + 1 } : {});
  const text = Object.entries(from.text ?? {}).filter(([, value]) => value !== undefined);
  const said = { ...drawn, ...Object.fromEntries(text), carries: from.carries, ...comes(NEW) };
  const made = drawBox(project, at, map, said);
  if (made === null) return null;
  for (const box of map.boxes)
    if (now.includes(box.name)) sayOfBoxHere(project, at, map, box, comes(box.name), pages);
  return made;
}
