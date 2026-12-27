/**
 * What is told beside a place on the pages: a box that is full, and a rule of
 * how pages end that something adjusted by hand has a page break; each in
 * words, with the ways that mend it where they are plain. Leaving it is always
 * one of them. Plain functions, tested on their own; what each way does is
 * `mending.ts`.
 */

import type { MapBox, PageMap, Trouble } from '$lib/api/pages';
import { t } from '$lib/i18n';
import { elementName, pageName, type About } from '../told';
import { samePlace } from '../under';
import type { Area } from '../ways';

/** The kinds of what is told beside a place: a box that is full, a rule broken, what stands past the page, or the text that an image over the fold reaches. */
const TOLD = ['over', 'broken', 'past', 'covered'] as const;
export type Told = Extract<Trouble, { kind: (typeof TOLD)[number] }>;

/** A way to mend what is told. */
export type Mend =
  | 'larger'
  | 'smaller-text'
  | 'heading-too'
  | 'line-too'
  | 'all-next'
  | 'picture-lower'
  | 'picture-smaller'
  | 'leave';

/** What of the troubles of the pages is told beside its place, of each page. */
export const toldOf = (trouble: readonly Trouble[]): Told[] =>
  trouble.filter((one): one is Told => (TOLD as readonly string[]).includes(one.kind));

/** What tells one from another, also after the pages have been made anew. */
export const keyOf = (one: Told): string =>
  one.kind === 'over'
    ? `over ${one.page} ${one.box}`
    : `${one.kind === 'broken' ? one.rule : one.kind} ${one.page} ${one.place.element} ${JSON.stringify(one.place.steps)}`;

/** What a box that is full contains, in words. */
function containsName(about: Pick<About, 'project' | 'called'>, id: string | undefined): string {
  if (!id) return '';
  return about.project.node(id) ? elementName(about, id) : t('pages-thing-picture');
}

/** What is told, in words. */
export function wordsOf(about: Pick<About, 'project' | 'called' | 'pages'>, one: Told): string {
  if (one.kind === 'over') {
    if (!one.box) return t('pages-told-no-box');
    const name = containsName(about, one.contains);
    if (one.lines && name) return t('pages-told-full-lines', { count: one.lines, name });
    if (one.lines) return t('pages-told-full-lines-plain', { count: one.lines });
    if (one.others) return t('pages-told-full-others', { count: one.others });
    if (one.wide) return t('pages-told-full-wide');
    return t('pages-told-full');
  }
  if (one.kind === 'past') {
    if (one.wide) return t('pages-told-past-wide');
    return one.turned ? t('pages-told-past-turned') : t('pages-told-past', { what: one.thing });
  }
  if (one.kind === 'covered')
    return t('pages-told-covered', { page: pageName(about.pages, one.by) });
  switch (one.rule) {
    case 'heading': {
      const { element, steps } = one.place;
      const named = element && steps.length === 1 && steps[0] === 'name';
      return named
        ? t('pages-told-heading', { name: elementName(about, element) })
        : t('pages-told-with-next');
    }
    case 'foot':
      return t('pages-told-foot');
    case 'head':
      return t('pages-told-head');
    case 'divided':
      return t('pages-told-divided');
    case 'later':
      return t('pages-told-later');
    case 'end':
      return t('pages-told-end');
  }
}

/** The least height of a picture that is made smaller to give room. */
const LEAST = 36;

/** A picture placed by hand on a page: a box that was drawn there and has a picture of the writer's, with the picture in it. */
export function placedPicture(map: PageMap): { box: MapBox; picture: Area } | null {
  for (const box of map.boxes) {
    const picture = box.things.find((thing) => thing.kind === 'picture');
    if (box.drawn && box.carries === 'figure' && picture) return { box, picture };
  }
  return null;
}

/**
 * Of a picture placed by hand, what would give a page `room` more points over it: to stand
 * so much lower, where there is so much room under it; or to be smaller, its foot where it
 * is, where it is high enough for that; nothing where neither would.
 */
export function pictureMend(
  map: PageMap,
  page: { height: number },
  room: number | undefined,
): 'picture-lower' | 'picture-smaller' | null {
  const placed = placedPicture(map);
  if (!placed || !room || room <= 0) return null;
  const { box, picture } = placed;
  const foot = page.height - (map.margins?.foot ?? 0);
  if (foot - (box.y + box.height) >= room) return 'picture-lower';
  if (picture.height - room >= LEAST) return 'picture-smaller';
  return null;
}

/** Whether what is told of is a text that is left over, which can go on in another box, and no word that is too wide. */
export const goesOnFrom = (one: Told): boolean =>
  one.kind === 'over' && !!one.box && !one.wide && !!(one.lines || one.others);

/** How much of the text of a box has no room, in words; nothing where all of it has, or what lacks room cannot go on. */
export function leftOver(
  trouble: readonly Trouble[],
  page: number,
  box: string | undefined,
): string | null {
  const one = toldOf(trouble).find(
    (of) => of.kind === 'over' && of.page === page && of.box === box && goesOnFrom(of),
  );
  if (one?.kind !== 'over') return null;
  return one.lines
    ? t('pages-left-over', { count: one.lines })
    : t('pages-left-over-others', { count: one.others ?? 0 });
}

/** Whether what is told of stands first in the running text of its page. */
function firstOnPage(map: PageMap, one: Told): boolean {
  if (one.kind !== 'broken') return false;
  const first = map.boxes.find((box) => box.carries === 'text')?.things[0];
  return !!first && samePlace(first.place, one.place);
}

/** Whether a box can be dragged larger: one there is one of for each line it carries cannot. */
const canGrow = (box: MapBox | undefined) => !!box && !box.byLine;

/** Whether the text of a box can be made smaller: it carries a text, and not a picture. */
const hasText = (box: MapBox | undefined) =>
  !!box && ['element', 'text', 'notes'].includes(box.carries);

/** The ways that mend what is told, in the order they are offered; leaving it last. */
export function mendsOf(one: Told, map: PageMap | undefined, page: { height: number }): Mend[] {
  const out: Mend[] = [];
  if (one.kind === 'over') {
    const box = map?.boxes.find((of) => of.name === one.box);
    if (canGrow(box)) out.push('larger');
    if (hasText(box)) out.push('smaller-text');
  } else if (one.kind === 'broken') {
    // A heading that begins its page already would not be mended by beginning the next.
    if (one.rule === 'heading' && !(map && firstOnPage(map, one))) out.push('heading-too');
    if (one.rule === 'foot') out.push('line-too');
    if (one.rule === 'divided' || one.rule === 'head') out.push('all-next');
    const picture = map && one.rule !== 'later' ? pictureMend(map, page, one.room) : null;
    if (picture) out.push(picture);
  }
  out.push('leave');
  return out;
}

/** What each way is called. */
export const MEND_WORDS: Readonly<Record<Mend, string>> = {
  larger: 'pages-told-larger',
  'smaller-text': 'pages-told-smaller-text',
  'heading-too': 'pages-told-heading-too',
  'line-too': 'pages-told-line-too',
  'all-next': 'pages-told-all-next',
  'picture-lower': 'pages-told-picture-lower',
  'picture-smaller': 'pages-told-picture-smaller',
  leave: 'pages-told-leave',
};
