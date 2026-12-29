/**
 * On which of its pages a box of a design is: it begins on one, that is the last it is on, and it is taken
 * out of one alone. Each is said with a letter of the text on that page, as all that is said of one page,
 * so that it goes along where that text comes to another (`here` of an adjustment, `Here` in
 * `crates/pages/src/read/adjusting.rs`).
 *
 * **From a page on** another box comes in the place of one: a copy of it, that begins there, while the one
 * it was made of stops. What is said of it then holds from there on, and the pages before are as they
 * were. The copy is called as that with a name of its own after a full stop, by which the two are known to
 * belong together: where it is to begin with the first again, it takes the place of it.
 *
 * Plain functions over the project, the map of a page and the pages, tested on their own; whoever calls one
 * that changes something makes the step of undo.
 */

import type { BoxSaid, MapBox, PageMap, PageOf } from '$lib/api/pages';
import { asStep, fromStep } from '$lib/project/model/design-paths';
import { designSaidIn, sayDesignIn } from '$lib/document/designs';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade } from '$lib/project/model/spots';
import { newId } from '$lib/util/id';
import {
  asAllOthers,
  boxPath,
  carriedOf,
  holdElsewhere,
  letterBeside,
  saidAs,
  type Carried,
} from '../drawn-boxes';
import { designPath } from '../laying';
import { atLeft, type Sides } from '../sides';
import type { Kept } from '../through/all-boxes';
import { textOf } from '../through/text-of';
import type { OnPages } from '../adjusting';
import { adjustedHere } from './here';
import {
  boxSaidAt,
  boxSaidIn,
  copyBox,
  homeOf,
  inEveryDesign,
  letBoxGoAll,
  pagesSaid,
} from './in-design';

export type Here = 'begins' | 'ends' | 'stops' | 'out';

/** What something said of a box on a page goes with: a letter of the text there, or the page itself, by its number. */
type Mark = Pick<Adjusted, 'element'> &
  ({ from: NonNullable<Adjustment['from']> } | { from?: undefined; onPage: number });

/** All that is said of a box of a design at single places, by its name. As it is now, also within a change that goes on. */
const saidOf = (project: Project, name: string): Adjusted[] =>
  project
    .elementsOfPages()
    .flatMap((id) => project.adjustmentsOf(id))
    .filter((one) => one.on === 'box' && !one.drawn && one.box === name);

/** What says so of a box, wherever it is; read as the pages are made, and not within a change. */
export const marksOf = (project: Project, name: string, here: Here): Adjusted[] =>
  project
    .elementsOfPages()
    .flatMap((id) => [...project.adjustedIn(id)])
    .filter((one) => one.on === 'box' && one.box === name && one.said.here === here);

/** The letter that something said of a box on a page goes with: one of what is not in the box, where there is any; nothing where the page has none. */
function letterOn(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
): Extract<Mark, { from: object }> | null {
  // Of a page laid by hand, of what it alone has: what is on others too may itself begin here, by a letter in this.
  const isOwn = (one: MapBox) => one.carries === 'text' || !!carriedOf(project, at, map, one);
  const there = map.own ? { ...map, from: undefined, boxes: map.boxes.filter(isOwn) } : map;
  const beside = letterBeside(project, at, there, textOf(box));
  if (beside && !isMade(beside.from.steps)) return beside;
  const { from } = there;
  if (!from?.element || isMade(from.steps)) return null;
  return { element: from.element, from: { steps: from.steps, at: from.at } };
}
/** The same, or the page itself, where that has none. */
const markOn = (project: Project, at: string, map: PageMap, box: MapBox): Mark =>
  letterOn(project, at, map, box) ?? { element: at, onPage: map.number };

const without = (said: Adjusted['said'], name: string) =>
  Object.fromEntries(Object.entries(said).filter(([of]) => of !== name));

/** Says something else in the place of an adjustment, or lets it go where that is nothing. */
function sayAgain(project: Project, one: Adjusted, now: Partial<Adjustment>) {
  const { id, element, ...was } = one;
  const next = { ...was, ...now };
  if (Object.keys(without(next.said, 'onPage')).length) project.adjust(element, next, id);
  else project.letAdjustmentGo(element, id);
}

/** Takes away what is said of on which pages a box is, and nothing else that is said with it. */
function letHere(project: Project, name: string, of: readonly Here[]) {
  for (const one of saidOf(project, name))
    if (of.some((here) => one.said.here === here))
      sayAgain(project, one, { said: without(one.said, 'here') });
}

const say = (project: Project, name: string, { element, ...of }: Mark, here: Here) =>
  project.adjust(element, {
    ...{ on: 'box', box: name },
    ...(of.from ? { from: of.from, said: { here } } : { said: { here, onPage: of.onPage } }),
  });

/** What something said goes with, to be compared. */
const placeOf = ({ element, from, said }: Adjusted) =>
  JSON.stringify([element, from, said.onPage ?? null]);

// ---- whether that follows the text, or is always on its page ----

/** What is said of a box of a design on a page alone, or from it on or up to it, by what the core tells acts there (`PageOf.adjusted`). */
export const saidHere = (project: Project, page: PageOf | undefined, name: string): Adjusted[] =>
  saidOf(project, name).filter(({ id }) => page?.adjusted?.includes(id));

/** Whether there is a letter on a page that what is said of a box there can go with. */
export const canGoWithText = (project: Project, at: string, map: PageMap, box: MapBox): boolean =>
  !!letterOn(project, at, map, box);

/** Whether a box is of the text that another contains, by its name: also one that is on none of the pages, as it ended or stopped. */
const isOfText = (project: Project, at: string, map: PageMap, box: MapBox) => (name: string) => {
  const text = textOf(box);
  const said = text && boxSaidIn(project, at, map.design ?? 'text', name);
  return !!said && asBox(project, name, said).said === text;
};

/** What is said of a box where another of its text, or one that comes in its place, begins or ends. */
const TOGETHER: readonly unknown[] = ['begins', 'ends', 'stops'] satisfies Here[];

/**
 * Has what is said of a box on a page go with the text beside it, or always be of that page; and where the other boxes of its
 * text, or that in whose place it came, begin and end, which was said together with it. What else is said of others there
 * is of them alone.
 */
export function goWithText(
  project: Project,
  at: string,
  page: PageOf | undefined,
  map: PageMap,
  box: MapBox,
  text: boolean,
) {
  const places = new Set(saidHere(project, page, box.name).map(placeOf));
  const letter = text ? letterOn(project, at, map, box) : null;
  if (text && !letter) return;
  const isText = isOfText(project, at, map, box);
  const goes = ({ box: name = '', said: { here } }: Adjusted) =>
    name === box.name ||
    (TOGETHER.includes(here) && (familyOf(name) === familyOf(box.name) || isText(name)));
  const those = project
    .elementsOfPages()
    .flatMap((id) => project.adjustmentsOf(id))
    .filter((one) => one.on === 'box' && !one.drawn && places.has(placeOf(one)) && goes(one));
  project.transact(() => {
    for (const one of those) {
      project.letAdjustmentGo(one.element, one.id);
      const [of, said] = [{ on: 'box' as const, box: one.box }, without(one.said, 'onPage')];
      if (letter) project.adjust(letter.element, { ...of, from: letter.from, said });
      else project.adjust(at, { ...of, said: { ...said, onPage: map.number } });
    }
  });
}

// ---- the pages that it is on ----

/** The pages, counted from 1, whose design has a box, whatever is said of it on single ones; where it is on those at one side of the spine alone, these. */
export function pagesWith(
  project: Project,
  at: string,
  pages: readonly PageOf[],
  name: string,
  sides: Sides,
): number[] {
  const boxes = new Map<string, BoxSaid | null>();
  const said = pagesSaid(project, at);
  return pages.flatMap(({ laid }, i) => {
    if (!laid) return [];
    const { design } = laid;
    if (!boxes.has(design)) boxes.set(design, boxSaidIn(project, at, design, name, false, said));
    const box = boxes.get(design);
    if (!box) return [];
    const isThere =
      !['left', 'right'].includes(box.onFacing ?? '') ||
      (box.onFacing === 'left') === atLeft(i + 1, sides);
    return isThere ? [i + 1] : [];
  });
}

/** Whether something that is said of a box acts on a page. */
const acts = (pages: readonly PageOf[], n: number, one: Adjusted) =>
  !!pages[n - 1]?.adjusted?.includes(one.id);

/**
 * Which of the pages of its design a box is on, as far as it is said on one of them; nothing of one that its page alone has, or of that of the
 * running text.
 */
export function onPages(
  project: Project,
  at: string,
  pages: readonly PageOf[],
  map: PageMap,
  box: MapBox,
  sides: Sides,
): OnPages | null {
  // That of the running text goes with the letters of it, which would leave the page with it.
  if (box.drawn || box.byLine || box.carries === 'text' || !box.path) return null;
  const n = map.number;
  const having = pagesWith(project, at, pages, box.name, sides);
  const stops = marksOf(project, box.name, 'stops');
  const next = having.find((one) => one > n);
  return {
    begins: marksOf(project, box.name, 'begins').some((one) => acts(pages, n, one)),
    ends:
      marksOf(project, box.name, 'ends').some((one) => acts(pages, n, one)) ||
      (next !== undefined && stops.some((one) => acts(pages, next, one))),
    first: having[0] === n,
    of: homeOf(project, at, map.design ?? 'text', box.name),
  };
}

/** Has a box begin on a page, and be on none before; or, where that was said, begin where it did without it. */
export function beginHere(project: Project, at: string, map: PageMap, box: MapBox, on: boolean) {
  if (!on) return fromTheStart(project, at, box.name);
  const mark = markOn(project, at, map, box);
  letHere(project, box.name, ['begins']);
  say(project, box.name, mark, 'begins');
}

/** The other boxes that the text of one comes again in, by their names: those that it comes to on the page before that, and those that it comes to after it, there or on pages that come. */
export function besidesOf(
  run: readonly Kept[],
  pages: readonly PageOf[],
  map: PageMap,
  box: MapBox,
): { before: string[]; after: string[] } {
  // One that a page alone has comes once, and the text goes on in it as before.
  const comes = run.filter(
    ({ page, path, drawn, name }) =>
      !!path && !drawn && !pages[page - 1]?.laid?.own && name !== box.name,
  );
  const nth = run.findIndex(({ page, name }) => page === map.number && name === box.name);
  const isBefore = (one: Kept) => one.page === map.number && run.indexOf(one) < nth;
  const before = [...new Set(comes.filter(isBefore).map(({ name }) => name))];
  const later = comes.filter((one) => one.page >= map.number && !isBefore(one));
  const after = [...new Set(later.map(({ name }) => name))].filter(
    (name) => !before.includes(name),
  );
  return { before, after };
}

/**
 * Has a page be the last that a box is on; or no longer. Of a text it is the last of all the boxes that this comes again
 * in (`besidesOf`): those that it comes to before it on that page end there too, and none that it would come to after it
 * is there. What has no room then is told at the box.
 */
export function endHere(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  on: boolean,
  { before, after }: { before: string[]; after: string[] } = { before: [], after: [] },
) {
  const mark = markOn(project, at, map, box);
  // Those that ended with it are on no page after, and are known by what they contain.
  const isText = isOfText(project, at, map, box);
  const named = project
    .elementsOfPages()
    .flatMap((id) => project.adjustmentsOf(id))
    .flatMap((one) => (one.on === 'box' && !one.drawn && one.box ? [one.box] : []));
  const others = [...new Set([...before, ...after, ...named.filter(isText)])].filter(
    (name) => name !== box.name,
  );
  // Where any of them ended before, by which all of them did.
  const ended = new Set(
    [box.name, ...others]
      .flatMap((name) => saidOf(project, name))
      .filter((one) => one.said.here === 'ends')
      .map(placeOf),
  );
  project.transact(() => {
    letHere(project, box.name, ['ends', 'stops']);
    for (const one of others.flatMap((name) => saidOf(project, name)))
      if ((one.said.here === 'ends' || one.said.here === 'stops') && ended.has(placeOf(one)))
        sayAgain(project, one, { said: without(one.said, 'here') });
    if (!on) return;
    for (const name of [...before, box.name]) say(project, name, mark, 'ends');
    for (const name of after) say(project, name, mark, 'stops');
  });
}

// ---- another box from a page on ----

/** What stands between the name of a box and that by which a copy of it is told from it. */
const APART = '.';
/** The name that a box and all copies of it have in common. */
const familyOf = (name: string) => name.split(APART)[0];
const copyOf = (name: string) => `${familyOf(name)}${APART}${newId().slice(0, 8)}`;

/**
 * From a page on another box comes in the place of one of a design, as that is on this page, on all that follow and have
 * it, whatever their design: gives its name. What is said on pages after this one is then of the other box.
 */
export function fromHereOn(
  project: Project,
  at: string,
  pages: readonly PageOf[],
  map: PageMap,
  box: MapBox,
): string {
  const mark = markOn(project, at, map, box);
  const design = map.design ?? 'text';
  const name = copyOf(box.name);
  const path = boxPath(homeOf(project, at, design, box.name), name);
  const actsOn = (some: readonly PageOf[]) => new Set(some.flatMap((page) => page.adjusted ?? []));
  const [now, later] = [
    actsOn(pages.slice(map.number - 1, map.number)),
    actsOn(pages.slice(map.number)),
  ];
  project.transact(() => {
    // What was said of this page alone holds from here on.
    const here = adjustedHere(project, at, map, box) ?? [];
    const own: Record<string, unknown> = Object.assign(
      {},
      ...here.map((one) => without(without(one.said, 'here'), 'onPage')),
    );
    if (map.own) {
      const all = pagesSaid(project, at);
      const sides = map.left ? [false, true] : [false];
      for (const left of sides) Object.assign(own, boxSaidAt(all, design, box.name, left));
      sayDesignIn(project, at, asAllOthers(project, at, design, box.name));
    }
    copyBox(project, at, box.name, name);
    const changes = saidAs(path, own);
    if (Object.keys(changes).length) sayDesignIn(project, at, inEveryDesign(project, at, changes));
    for (const one of saidOf(project, box.name)) {
      if (now.has(one.id) || here.some(({ id }) => id === one.id)) {
        // Where it ends on this page, or stops before the next, that is said of what is here now.
        const { here: is } = one.said;
        sayAgain(project, one, is === 'ends' ? { box: name, said: { here: is } } : { said: {} });
      } else if (later.has(one.id)) sayAgain(project, one, { box: name });
    }
    say(project, name, mark, 'begins');
    say(project, box.name, mark, 'stops');
  });
  return name;
}

/**
 * Has a box that one page alone has be on that page and on all that follow it, whatever their design: it is said in the
 * one that all others are based on, by its path there, and begins on this page. No page comes of it. From the first page
 * on it is on every one.
 */
export function aloneFromHereOn(
  project: Project,
  at: string,
  map: PageMap,
  box: MapBox,
  carried: Carried,
  path: string,
) {
  const mark = map.number > 1 ? markOn(project, at, map, box) : null;
  project.transact(() => {
    holdElsewhere(project, at, carried, at, path);
    if (mark) say(project, box.name, mark, 'begins');
  });
}

/** A box begins where the one that it came in the place of did, which goes; or, where there is none, on the first of its pages. */
export function fromTheStart(project: Project, at: string, name: string) {
  const begun = saidOf(project, name).find((one) => one.said.here === 'begins');
  const was =
    begun &&
    project
      .elementsOfPages()
      .flatMap((id) => project.adjustmentsOf(id))
      .find(
        (one) =>
          one.said.here === 'stops' &&
          !!one.box &&
          one.box !== name &&
          familyOf(one.box) === familyOf(name) &&
          placeOf(one) === placeOf(begun),
      )?.box;
  project.transact(() => {
    letHere(project, name, ['begins']);
    if (!was) return;
    for (const one of saidOf(project, was)) {
      const said = one.said.here === 'stops' ? without(one.said, 'here') : one.said;
      sayAgain(project, one, { box: name, said });
    }
    letBoxGoAll(project, at, was);
  });
}

/** Takes away a box that is there from a page on, with what was said of it on single pages: the pages before have theirs still. */
export function letCopyGo(project: Project, at: string, name: string) {
  project.transact(() => {
    for (const one of saidOf(project, name)) project.letAdjustmentGo(one.element, one.id);
    letBoxGoAll(project, at, name);
  });
}

// ---- taken out of one page ----

/**
 * What says of a page that a box is not on it. Never a letter in the box itself: that goes on in the next one as the
 * box is gone, and what is said with it would be of the page of that, while the box stood where it was.
 */
const markWithout = (project: Project, at: string, map: PageMap, box: MapBox): Mark | null =>
  map.own
    ? null
    : (letterBeside(project, at, map, textOf(box)) ?? { element: at, onPage: map.number });

/** Whether it can be said of a page that a box of a design is not on it. */
export const canTakeOut = (project: Project, at: string, map: PageMap, box: MapBox): boolean =>
  !!markWithout(project, at, map, box);

/** Takes a box of a design out of one page alone. Whether it could be said. */
export function takeOut(project: Project, at: string, map: PageMap, box: MapBox): boolean {
  const mark = markWithout(project, at, map, box);
  return !!mark && say(project, box.name, mark, 'out') !== null;
}

/** A box that was taken out of a page that has it by its design, as it can be put back. */
export interface TakenOut {
  name: string;
  /** What it carries, as a map tells of a box; it has no place on the page. */
  box: MapBox;
  back: () => void;
}

/** The boxes that were taken out of a page alone, whichever way that was said. */
export function takenOut(
  project: Project,
  at: string,
  page: PageOf | undefined,
  map: PageMap,
): TakenOut[] {
  const out: TakenOut[] = [];
  const design = map.design;
  if (!design) return out;
  const add = (name: string, back: () => void, from = design) => {
    const said = boxSaidIn(project, at, from, name, map.left);
    if (said && !out.some((one) => one.name === name))
      out.push({ name, box: asBox(project, name, said), back });
  };
  const ids = new Set(page?.adjusted);
  for (const one of project.elementsOfPages().flatMap((id) => [...project.adjustedIn(id)])) {
    if (!ids.has(one.id)) continue;
    if (one.on === 'box' && one.box && one.said.here === 'out')
      add(one.box, () => sayAgain(project, one, { said: without(one.said, 'here') }));
    if (one.on === 'page')
      for (const [path, value] of Object.entries(one.said))
        if (value === null && path.startsWith('boxes/') && path.split('/').length === 2)
          add(path.slice('boxes/'.length), () =>
            sayAgain(project, one, { said: without(one.said, path) }),
          );
  }
  if (!map.own) return out;
  // Of a page laid by hand its own design says it; what it is without that is in the design it is based on.
  const own = `${designPath(design)}/boxes/`;
  for (const [path, value] of Object.entries(designSaidIn(project, at))) {
    if (value !== null || !path.startsWith(own) || path.slice(own.length).includes('/')) continue;
    add(
      fromStep(path.slice(own.length)),
      () => sayDesignIn(project, at, { [path]: undefined }),
      page?.laid?.based ?? 'text',
    );
  }
  return out;
}

/** What a design says of a box, as a map tells of one, as far as it is named by that. */
function asBox(project: Project, name: string, said: Record<string, unknown>): MapBox {
  const carries = said.carries as { element?: string; figure?: string } | string | undefined;
  const of = typeof carries === 'object' ? (carries.element ?? carries.figure) : undefined;
  const kind =
    typeof carries === 'object'
      ? 'figure' in carries
        ? 'figure'
        : 'element'
      : (carries ?? 'nothing');
  // A design names what its type brought by the id that has there.
  const element = [...project.nodes].find(([id, node]) => id === of || node.given === of)?.[0];
  return {
    name,
    carries: kind as MapBox['carries'],
    ...(of ? { said: element ?? of } : {}),
    ...{ x: 0, y: 0, width: 0, height: 0, things: [] },
  };
}
