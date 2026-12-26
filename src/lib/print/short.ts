/**
 * The boxes of a document's pages that do not show all their text, said
 * before the document is printed or written as a file of its pages (step 27b
 * of the typesetting anew): nothing is printed past a box, so what one has no
 * room for is left out of what is printed. Each is said by what it contains,
 * as the window calls that elsewhere, and its page, and leads to its place on
 * the page. So is what of the running text nothing can hold, which stands
 * past the foot of its page all the same, or past its side where it is
 * turned (step 28b). Nothing is held back by it. Plain functions, tested on
 * their own.
 */

import type { Found, MapBox, PageMap, PageOf, PastThing, TextPlace, Trouble } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { elementName, pageName, troubleArea, type Area } from '$lib/pages';

/** A box that has more than it has room for, as the engine tells it. */
export type Over = Extract<Trouble, { kind: 'over' }>;

/** What stands past the foot of its page, or past its side, as the engine tells it. */
export type Past = Extract<Trouble, { kind: 'past' }>;

/** What a box does not show all of: what it is called, and where it stands. */
export interface Short {
  /** The page, counted from 1. */
  page: number;
  /** The box's name in the design of its page. */
  box: string;
  /** What it contains, the element or the picture, by its id; nothing where it is not one thing. */
  contains?: string;
  /** Whether lines of text are left out; else pictures, tables or parts of them. */
  lines: boolean;
  /** The box as the map of its page has it; nothing where it is not there. */
  shown?: MapBox;
  /** Of what stands past its page, which has no box of its own: what it is, its place, and where it stands on the page as the map has it. */
  past?: { thing: PastThing; turned: boolean; wide: boolean; place: TextPlace; area?: Area };
}

/** The boxes that do not show all that is in them, in the order of their pages. */
export const oversOf = (trouble: readonly Trouble[]): Over[] =>
  trouble.filter((one): one is Over => one.kind === 'over').sort((a, b) => a.page - b.page);

/** What stands past its page, in the order of the pages. */
export const pastOf = (trouble: readonly Trouble[]): Past[] =>
  trouble.filter((one): one is Past => one.kind === 'past').sort((a, b) => a.page - b.page);

/** The pages whose maps are to be asked for, to say where the boxes stand, and what stands past its page. */
export const pagesOfOvers = (overs: readonly { page: number }[]): number[] => [
  ...new Set(overs.map((one) => one.page)),
];

/** Each box that does not show all of it, with the box as the maps of the pages have it. */
export function shortOf(overs: readonly Over[], maps: readonly PageMap[]): Short[] {
  return overs.map((one) => {
    const shown = maps
      .find((map) => map.number === one.page)
      ?.boxes.find((box) => box.name === one.box);
    return {
      page: one.page,
      box: one.box,
      ...(one.contains ? { contains: one.contains } : {}),
      lines: !!one.lines || !one.others,
      ...(shown ? { shown } : {}),
    };
  });
}

/** Each thing that stands past its page, with where it stands as the maps of the pages have it. */
export function shortOfPast(past: readonly Past[], maps: readonly PageMap[]): Short[] {
  return past.map((one) => {
    const map = maps.find((map) => map.number === one.page);
    const area = map ? troubleArea(map, one) : null;
    const { thing, place } = one;
    return {
      page: one.page,
      box: '',
      lines: thing === 'text',
      past: { thing, turned: !!one.turned, wide: !!one.wide, place, ...(area ? { area } : {}) },
    };
  });
}

/** What tells one that is said from another. */
export const shortKey = (short: Short): string =>
  short.past
    ? `${short.page} past ${short.past.place.element} ${JSON.stringify(short.past.place.steps)}`
    : `${short.page} ${short.box}`;

/** What reads the names of what boxes contain. */
export interface Naming {
  project: Project;
  pages: readonly PageOf[];
  /** What elements without a name are called, by their ids. */
  called: Readonly<Record<string, string>>;
}

/** The kind of a picture, a table or a formula that a box contains, by what stands in it. */
function figureKind(box: MapBox | undefined): 'table' | 'formula' | 'picture' {
  // Its captions stand there too, as texts, and what is in the cells of a table.
  const kinds = box?.things.map((thing) => thing.kind) ?? [];
  return kinds.includes('table') ? 'table' : kinds.includes('formula') ? 'formula' : 'picture';
}

/** The element in which a thing that a box contains is written, where it is one of the project. */
function writtenIn(naming: Naming, box: MapBox | undefined): string | null {
  const element = box?.things.find((thing) => thing.place.element)?.place.element;
  return element && naming.project.node(element) ? element : null;
}

/**
 * A box that does not show all of it, in words, beginning with its page: by
 * the element it contains; a picture, a table or a formula by the element it
 * is written in; else as a box.
 */
export function shortWords(naming: Naming, short: Short): string {
  const page = pageName(naming.pages, short.page);
  const { contains, shown, past } = short;
  if (past) {
    const element = past.place.element;
    const name = element && naming.project.node(element) ? elementName(naming, element) : null;
    if (past.wide)
      return name
        ? t('export-short-past-wide', { page, name })
        : t('export-short-past-wide-nameless', { page });
    if (past.turned)
      return name
        ? t('export-short-past-turned', { page, name })
        : t('export-short-past-turned-nameless', { page });
    return name
      ? t('export-short-past', { page, kind: past.thing, name })
      : t('export-short-past-nameless', { page, kind: past.thing });
  }
  if (contains && naming.project.node(contains)) {
    const name = elementName(naming, contains);
    return short.lines
      ? t('export-short-element', { page, name })
      : t('export-short-element-things', { page, name });
  }
  if (contains || shown?.carries === 'figure') {
    const kind = figureKind(shown);
    const element = writtenIn(naming, shown);
    return element
      ? t('export-short-figure', { page, kind, name: elementName(naming, element) })
      : t('export-short-figure-nameless', { page, kind });
  }
  // What the running text, or any other box, has: the element that stands first in it.
  const element = writtenIn(naming, shown);
  if (element) {
    const name = elementName(naming, element);
    return short.lines
      ? t('export-short-element', { page, name })
      : t('export-short-element-things', { page, name });
  }
  return t('export-short-box', { page });
}

/** Where a box that does not show all of it is shown: the box on its page, or the whole page where the box is not known. */
export function foundOf(short: Short, pages: readonly PageOf[]): Found {
  const box = short.shown ?? short.past?.area;
  if (box) return { page: short.page, x: box.x, y: box.y, width: box.width, height: box.height };
  const page = pages[short.page - 1];
  return { page: short.page, x: 0, y: 0, width: page?.width ?? 0, height: page?.height ?? 0 };
}
