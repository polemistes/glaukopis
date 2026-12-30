/**
 * Another design for a page, a new design, and a design made of a page: plain
 * functions, tested on their own. What a design is called where a page is
 * taken; where a choice of one holds; what the pages would be asked for with,
 * were it chosen, so that the page can be shown made by it before it is; and a
 * page as a small page of boxes, as the designs are shown.
 *
 * Nothing here is of a chapter: where a choice holds for the first page of
 * every element of a division, that is said in the document's own word for it
 * (`PageLaid.every`).
 */

import type {
  BoxShown,
  DesignChanges,
  DesignShown,
  Laid,
  MapBox,
  PageLaid,
  PageMap,
  PagesRequest,
} from '$lib/api/pages';
import { amongWords, t } from '$lib/i18n';
import { designPath } from '../laying';
import { designName } from '../names';
import { everyPageTold } from '../told';

/** The design that every other is based on where it says none. */
export const TEXT = 'text';

/** The part of a path of a design that is a name, as the core escapes it. */
const unescaped = (step: string) => step.replaceAll('~1', '/').replaceAll('~0', '~');

/** A copy of what is said, in which nothing is shared with it. */
const copied = <T>(value: T): T => (value === undefined ? value : structuredClone(value));

/**
 * All that the document says of one design of pages, put together from what
 * is said of it whole (`pages/<name>`) and by the paths under it, as the core
 * lays them on each other.
 */
export function saidOfDesign(said: DesignChanges, name: string): Record<string, unknown> {
  const path = designPath(name);
  const whole = said[path];
  const out: Record<string, unknown> =
    whole && typeof whole === 'object' && !Array.isArray(whole)
      ? (copied(whole) as Record<string, unknown>)
      : {};
  for (const [at, value] of Object.entries(said)) {
    if (!at.startsWith(path + '/')) continue;
    const steps = at
      .slice(path.length + 1)
      .split('/')
      .map(unescaped);
    let into = out;
    for (const step of steps.slice(0, -1)) {
      const next = into[step];
      if (!next || typeof next !== 'object' || Array.isArray(next)) into[step] = {};
      into = into[step] as Record<string, unknown>;
    }
    into[steps[steps.length - 1]] = copied(value);
  }
  return out;
}

/** What a box of a design says of what it contains, and not of how it looks or where it stands. */
const CONTENT = new Set(['carries', 'empty']);

/**
 * Whether a design that is a page's own says more than the design it is
 * based on and what each of its boxes contains: a box of its own, one let
 * go, a box or the page otherwise than there. A page whose own design says
 * no more is made by the other, and is called by that.
 */
export function ownDiffers(said: DesignChanges, name: string): boolean {
  const own = saidOfDesign(said, name);
  for (const [key, value] of Object.entries(own)) {
    if (key === 'own' || key === 'based' || key === 'name') continue;
    if (key !== 'boxes' || !value || typeof value !== 'object') return true;
    for (const of of Object.values(value as Record<string, unknown>)) {
      if (!of || typeof of !== 'object') return true;
      if (Object.keys(of).some((setting) => !CONTENT.has(setting))) return true;
    }
  }
  return false;
}

/** What a design of the document is called, by its name in that, and that name. */
const wordFor = (name: string, designs: readonly DesignShown[]) => {
  const shown = designs.find((design) => design.name === name);
  return { word: designName(name, shown?.called ?? undefined), name };
};

/**
 * What a page's design is called in its bar: of one that is its own and says
 * more than what it is based on, *Of its own*; else the design it is made by.
 * `designs` are those the document has, by which a name is told. A page that cannot
 * be laid by hand is called by the design that its map has, `made`; one that is left
 * empty has none.
 */
export function laidWord(
  laid: PageLaid | undefined,
  said: DesignChanges,
  designs: readonly DesignShown[],
  made?: string,
): { word: string; name: string | null } {
  if (!laid) return made ? wordFor(made, designs) : { word: '', name: null };
  if (!laid.own) return { word: designName(laid.design, laid.called), name: laid.design };
  if (ownDiffers(said, laid.design)) return { word: t('pages-design-own'), name: null };
  return wordFor(laid.based ?? TEXT, designs);
}

/** Where the choice of a design for a page holds. */
export interface Holds {
  every: boolean;
  label: string;
}

/**
 * Where another design for a page can hold: on it alone, or on every page
 * like it, which are called by the design that they have; of the first page of every element of a
 * division, that is said so, in the document's own word for the division.
 */
export function holdsOf(laid: PageLaid, designs: readonly DesignShown[]): [Holds, Holds] {
  const division = laid.every?.trim();
  const now = laid.own ? (laid.based ?? TEXT) : laid.design;
  const called = designs.find((design) => design.name === now)?.called ?? undefined;
  const every =
    laid.first && division
      ? t('pages-design-first-of-every', { division: amongWords(division) })
      : everyPageTold(now, called);
  return [
    { every: false, label: t('pages-only-this-page') },
    { every: true, label: every },
  ];
}

/**
 * What the document says of its design once what the core worked out is
 * written, as `writeLaid` writes it: all that is said of the designs that are
 * let go first, then what is said.
 */
export function laidOver(said: DesignChanges, laid: Laid): DesignChanges {
  const out: DesignChanges = { ...said };
  for (const name of laid.letGo ?? []) {
    const path = designPath(name);
    for (const one of Object.keys(out))
      if (one === path || one.startsWith(path + '/')) delete out[one];
  }
  return Object.assign(out, laid.say);
}

/**
 * The request for the pages as they would be with something laid that is not
 * written: what is `said` of the design of its pages (`designSaidIn`)
 * is the last of the changes where it says anything (`designOf` in
 * `document/designs.ts`), and stands in their place; where it says nothing,
 * what it would say comes after them.
 */
export function withLaid(asked: PagesRequest, said: DesignChanges, laid: Laid): PagesRequest {
  const changes = [...(asked.changes ?? [])];
  const now = laidOver(said, laid);
  if (Object.keys(said).length && changes.length) changes[changes.length - 1] = now;
  else changes.push(now);
  return { ...asked, changes };
}

/**
 * A page as a small page of its boxes, without what they contain, as the
 * designs are shown: what stands by its line is not among them.
 */
export function smallOf(map: PageMap, width: number, height: number): DesignShown {
  const boxes = map.boxes
    .filter((box) => !box.byLine)
    .map((box): BoxShown => ({
      name: box.name,
      carries: box.carries,
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      columns: box.columns?.length ? box.columns : [[box.x, box.width]],
    }));
  return { name: map.design ?? TEXT, width, height, boxes };
}

/** So small a box may be at the least, in points, to have *Choose an element* in it: no line or rule has. */
const WAITS_AT_LEAST = { width: 36, height: 24 };

/**
 * The boxes of a page that wait to be told what they contain: those of a design that had something, and those that
 * contain nothing and of which nothing is seen, where they are large enough to hold something; each with which of its
 * name it is (`BoxOf.nth`). A line or a shape is something by itself, and waits for nothing.
 */
export function waitingIn(map: PageMap): { box: MapBox; nth: number }[] {
  const seen = new Map<string, number>();
  const out: { box: MapBox; nth: number }[] = [];
  for (const box of map.boxes) {
    const nth = seen.get(box.name) ?? 0;
    seen.set(box.name, nth + 1);
    const isBare = box.carries === 'nothing' && !box.ground && !box.border;
    if (box.byLine || !(box.waits || isBare)) continue;
    if (box.width < WAITS_AT_LEAST.width || box.height < WAITS_AT_LEAST.height) continue;
    out.push({ box, nth });
  }
  return out;
}
