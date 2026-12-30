/**
 * What is taken of the pages copied, and put on them again (`clip.svelte.ts`).
 *
 * - **A box** is copied with all that is said of it. A text that stands whole in it is copied, as a
 *   new element where new texts go; one that goes through more boxes goes on in the copy, as one more
 *   box of it. What was cut is the same element again, where it is in no other box by then.
 * - **An image, a table or an equation** goes into the box that is selected (`adding/into.ts`): what that contains, where
 *   it has nothing in it; in the place of another image that it shows; or in its text, after what stands of that in the box. Where
 *   none is selected that can have it, it gets a box of its own. What was cut is the same again, with what was said of it
 *   and of its box; a copy is another, of which nothing is said. It is on the clipboard of the system as well,
 *   to be put into a text where one writes; and one that was copied elsewhere comes from there (`outside.ts`).
 * - **A page** is put after the one that is taken, or in view, with the boxes it had and what they contained.
 *
 * Each is one step of undo, and what was put there is taken.
 */

import * as Y from 'yjs';
import {
  pagesBoxes,
  pagesLay,
  type BoxOn,
  type BoxSaid,
  type CarriesSaid,
  type MapBox,
  type PageMap,
  type Step,
} from '$lib/api/pages';
import type { Block, Inline } from '$lib/api/text';
import { thingLeaves } from '$lib/editor/things-moved';
import {
  makePortable,
  portable,
  type Portable,
  type PortableElement,
} from '$lib/projects/portable';
import type { Project } from '$lib/project/model/project.svelte';
import { readBody } from '$lib/project/model/text';
import { letGo, putWithin, saidWithin, thingsOf } from '$lib/project/model/things-said';
import { putWritten } from '$lib/references/copying';
import { afterSelected, goesInto, type Goes } from '../adding/into';
import { anotherImage, blocksInto, imageOf, nameOfFile, type PictureOf } from '../adding/picture';
import { ASIDE } from '../adding/usual';
import { pageToDrawOn } from '../boxes/following';
import { boxSaidAt, pagesSaid } from '../boxes/in-design';
import {
  carriedOf,
  drawBox,
  drawnBy,
  drawnOf,
  inFront,
  placeSaid,
  roomOf,
  type Rect,
} from '../drawn-boxes';
import { designPath, laying, ownDesignIn, writeFollowing, writeLaid } from '../laying';
import { AWAY } from '../moving/placing';
import { heldBy, isPictureBox, stepOf, type Way } from '../ways';
import { thingCopied } from '../writing/copying';
import type { Lent } from './lent';
import { clip, type BoxHeld, type Held, type PageHeld, type ThingHeld } from './clip.svelte';

type On = Pick<Lent, 'project' | 'at' | 'pages' | 'taking' | 'adjusting'>;

/** What is said of where a box stands, of what it contains, and of its place among others, which a copy has anew. */
const ANEW = new Set([
  ...['carries', 'from', 'inner', 'outer', 'top', 'foot', 'width', 'height', 'panel', 'more', 'by'],
  // A copy is on its page alone, at whichever side of the spine that is.
  ...['order', 'textOrder', 'same', 'onFacing', 'here', 'with'],
]);

/** What says something: a design tells what nobody said as nothing. */
const says = (value: unknown): boolean =>
  value !== null &&
  value !== undefined &&
  value !== '' &&
  !(typeof value === 'object' && !Object.keys(value).length);

// ---- copied ----

/** A box of a page as it is held. */
async function boxHeld(on: On, map: PageMap, box: MapBox): Promise<BoxHeld | ThingHeld | null> {
  const { project, at, pages } = on;
  const { x, y, width, height } = box;
  const rect = { x, y, width, height };
  const own = drawnOf(project, box)?.said ?? ownSaid(project, at, map, box);
  const told = own ? null : await pages.all({ page: map.number, box: box.name });
  const look: Record<string, unknown> = own ?? { ...told?.look, ...told?.named };
  const said = Object.fromEntries(
    Object.entries(look).filter(([name, value]) => !ANEW.has(name) && says(value)),
  );
  const high = says(look.height) || (says(look.top) && says(look.foot)) || box.carries === 'text';
  if (box.carries === 'figure' && box.said) {
    // An image that was placed is one of its text all the same.
    const there = project.whereIsThing(box.said);
    const held = there && thingHeld(project, there.element, there.steps, rect);
    return held && { ...held, box: { said, high } };
  }
  const id = box.carries === 'element' ? box.said : undefined;
  if (!id || !project.node(id))
    return { is: 'box', said, rect, high, carries: carriesOf(box), text: null };
  const boxes = await pagesBoxes(pages.key, id).catch(() => []);
  const full = pages.trouble.some(
    (one) => one.kind === 'over' && !one.wide && one.box === box.name && one.page === map.number,
  );
  // One that its text does not come to has none of it, though another box alone has it all.
  const isIt = (one: BoxOn) => one.name === box.name && one.page === map.number;
  const others = boxes.filter((one) => !isIt(one));
  const whole = !!box.same || (others.every((one) => one.empty) && !full);
  const text = { id, portable: textAlone(project, id), whole, goesOn: !!others.length };
  return { is: 'box', said, rect, high, carries: { element: id }, text };
}

/**
 * An element as another project can take it, without the boxes that were drawn and are kept with it. They are not its
 * text: one of them may be the very box that is copied, which would come with the text once more, where it stood; and an image
 * that has a place of its own stands in its text again.
 */
function textAlone(project: Project, id: string): Portable {
  const all = portable(project, [id]);
  const alone = ({ pages, ...of }: PortableElement): PortableElement => {
    const { adjusted, ...said } = pages ?? {};
    const left = adjusted?.filter((one) => !one.drawn) ?? [];
    return {
      ...of,
      pages: { ...said, ...(left.length ? { adjusted: left } : {}) },
      children: of.children.map(alone),
    };
  };
  return { ...all, elements: all.elements.map(alone) };
}

/** How many elements a text is, with all that is under it. */
const manyOf = (one: BoxHeld | ThingHeld): number => {
  const many = ({ children }: PortableElement): number =>
    children.reduce((sum, child) => sum + many(child), 1);
  return one.is === 'box' && one.text ? many(one.text.portable.elements[0]) : 0;
};

const ownSaid = (project: Project, at: string, map: PageMap, box: MapBox) => {
  const carried = carriedOf(project, at, map, box);
  return carried && 'said' in carried ? carried.said : null;
};

/** What a box contains, where that is no text of its own: one for an element or an image that has none waits for one. */
const carriesOf = ({ carries, said }: MapBox): CarriesSaid => {
  if (carries === 'element') return said ? 'nothing' : { element: '' };
  if (carries === 'figure') return said ? 'nothing' : { figure: '' };
  return carries;
};

/** An image, a table or an equation of a text, with its captions, as an element that has nothing else. */
export function thingHeld(
  project: Project,
  element: string,
  steps: readonly Step[],
  rect: Rect,
): ThingHeld | null {
  const text = project.thingAt(element, [...steps]);
  const all = portable(project, [element]);
  const [of] = all.elements;
  if (!text.length || !of) return null;
  const alone = { id: of.id, name: nameFor(text), text, facts: {}, children: [] };
  const id = idOf(text);
  const node = nodeOf(project, element, id);
  return {
    is: 'thing',
    portable: { ...all, elements: [alone], links: [] },
    rect,
    ...{ id, element, box: null },
    within: node ? (saidWithin(project, element, new Map([[id, node]])).get(id) ?? null) : null,
  };
}

/** What an element is called that has an image and nothing else but its captions: as the file of that, as any that is made of one. */
export const nameFor = (blocks: readonly Block[]): Inline[] => {
  const figure = blocks.find((block) => block.kind === 'figure');
  return figure ? [{ kind: 'text', text: nameOfFile(figure.name), marks: {} }] : [];
};

/** The id of an image, a table or an equation, among its captions; empty where it has none. */
export const idOf = (blocks: readonly Block[]): string =>
  blocks.flatMap((block) => ('id' in block ? [block.id] : []))[0] ?? '';

/** One in the text of an element, by its id. */
function nodeOf(project: Project, element: string, id: string): Y.XmlElement | undefined {
  const body = project.fragment(element, 'body');
  return id && body ? thingsOf(body).get(id) : undefined;
}

/** Whether something that a way leads to can be copied. */
export const canCopyWay = (
  { project, pages }: Pick<On, 'project' | 'pages'>,
  way: Way,
): boolean => {
  if (stepOf(way) === 'page') return !!pages.pages[way.page - 1]?.laid;
  if (stepOf(way) === 'box') return true;
  const place = heldBy(way)?.place;
  return !!place?.element && project.thingAt(place.element, place.steps).length > 0;
};

/** Holds what some ways lead to; whether anything was. */
export async function copyWays(on: On, ways: readonly Way[], cut = false): Promise<boolean> {
  const { project, at, pages } = on;
  const [first] = ways;
  if (!first) return false;
  const from = { project, at, page: first.page };
  const hold = (all: (BoxHeld | ThingHeld)[] | PageHeld) => {
    // What was cut is put where it stood the first time.
    clip.hold({ all, from, cut, times: cut ? -1 : 0 });
    return true;
  };
  if (stepOf(first) === 'page') {
    const page = await pageHeld(on, first.page);
    return !!page && hold(page);
  }
  const all: (BoxHeld | ThingHeld)[] = [];
  for (const way of ways) {
    const map = await pages.map(way.page);
    if (!map) continue;
    const place = heldBy(way)?.place;
    if (stepOf(way) === 'box') {
      const box = map.boxes.filter((one) => one.name === way.box?.name)[way.box?.nth ?? 0];
      const held = box && (await boxHeld(on, map, box));
      if (held) all.push(held);
    } else if (place?.element) {
      const thing = map.boxes
        .flatMap((box) => box.things)
        .find((one) => JSON.stringify(one.place) === JSON.stringify(place));
      const { x, y, width, height } = thing ?? { x: 0, y: 0, width: 100, height: 100 };
      const held = thingHeld(project, place.element, place.steps, { x, y, width, height });
      if (held) all.push(held);
    }
  }
  // It may be put into a text where one writes, too (`copyForTexts`).
  for (const one of cut ? all : [])
    if (one.is === 'thing' && one.within) thingLeaves(project, one.element, one.id, one.within);
  return !!all.length && hold(all);
}

/** Puts an image, a table or an equation on the clipboard of the system too, as a copy from the text does: asked at once, while the key is answered. Whether it is one. */
export function copyForTexts({ project, at }: On, way: Way): boolean {
  const place = heldBy(way)?.place;
  const blocks = place?.element ? project.thingAt(place.element, place.steps) : [];
  if (!place || !blocks.length) return false;
  clip.seen(idOf(blocks));
  putWritten(thingCopied(project, at, place)).catch((error) =>
    console.warn('it was not put on the clipboard', error),
  );
  return true;
}

/** A page as it is held: the design that a copy of it would have, and what its boxes contain. */
async function pageHeld(on: On, page: number): Promise<PageHeld | null> {
  const { pages } = on;
  const laid = await pagesLay(pages.key, page, laying('copy'));
  const map = await pages.map(page);
  const own = laid && ownDesignIn(laid);
  const design = own ? (laid.say[designPath(own)] as Record<string, unknown>) : null;
  if (!design || !map) return null;
  const boxes = new Map<string, BoxHeld | ThingHeld>();
  for (const box of map.boxes) {
    if (box.carries !== 'element' && box.carries !== 'figure') continue;
    const held = await boxHeld(on, map, box);
    if (held) boxes.set(box.name, held);
  }
  return { is: 'page', design, boxes };
}

// ---- put on the pages ----

/** Something that is made in a project, where new elements go: that has been there before what is made in it. */
class Making {
  readonly project: Project;
  readonly at: string;
  #under: string | null = null;
  /** The elements that something was cut from, which boxes were given again. */
  readonly #given = new Set<string>();
  /** What the elements that were made, and the images in them, are called here, by the ids that they had. */
  readonly ids = new Map<string, string>();

  constructor(project: Project, at: string) {
    this.project = project;
    this.at = at;
  }

  /**
   * Asks where new texts go, where something is made anew of what is held and that is not said: whether it can be done.
   * What is asked is `needs`.
   */
  async asks({ newTexts }: On['adjusting'], needs: boolean): Promise<boolean> {
    if (!needs) return true;
    if (!(await newTexts.placed())) return false;
    this.#place = () => newTexts.under();
    return true;
  }
  #place: (() => string) | null = null;

  /** Has it the place where new elements go, in the step of undo that makes them. */
  begin() {
    this.#under = this.#place?.() ?? null;
  }

  /** An element made anew, where new texts go; with `keepThings`, what stands in it is what was cut. */
  element(of: Portable, keepThings = false, under = this.#under): string | null {
    if (!under) return null;
    const how = { keepThings, ids: this.ids };
    return makePortable(this.project, of, { under }, null, how)[0] ?? null;
  }

  /** Whether a box shows the element itself again, and not a copy: one that goes on elsewhere, or what was cut, where nothing else has got it since. */
  isAgain({ text }: BoxHeld, cut: boolean, free: (id: string) => boolean): boolean {
    if (!text || !this.isHere(text.id)) return false;
    return !text.whole || (cut && (text.goesOn || free(text.id)) && !this.#given.has(text.id));
  }

  /** Whether an element can be shown on these pages as it is: another of the document that is typeset by itself has not what stands here, nor this one what stands there. */
  isHere(id: string): boolean {
    return this.project.tree(this.at).depth.has(id);
  }

  /** What a box contains again. */
  carries(box: BoxHeld, cut: boolean, free: (id: string) => boolean): BoxSaid {
    const { carries, text } = box;
    if (!text) return { carries, ...(typeof carries === 'object' ? { empty: true } : {}) };
    const { id, portable: of } = text;
    const again = this.isAgain(box, cut, free);
    if (again) this.#given.add(id);
    const element = again ? id : this.element(of);
    return element ? { carries: { element } } : { carries: 'nothing', empty: true };
  }

  /**
   * What a box of a page contains that is put there with all its boxes: where it is the same on every page, as a header, it
   * is so on this one too; and what stands in a text that was copied to the page is that of the copy.
   */
  onPage(one: BoxHeld | ThingHeld, isSame: boolean): BoxSaid | null {
    const id = one.is === 'thing' ? one.id : one.text!.id;
    const copied = this.ids.get(id);
    if (one.is === 'box') {
      if (isSame && this.isHere(id)) return { carries: { element: id } };
      return copied ? { carries: { element: copied } } : this.carries(one, false, () => false);
    }
    if (copied) return { carries: { figure: copied } };
    const element = this.element(one.portable);
    return element ? { carries: { element } } : null;
  }

  /** The blocks of a thing, to be put into a text of this document: with what it brings of works, kinds and files. */
  blocks(of: Portable, keepThings = false): Block[] {
    // It is made to be read, and is there no longer.
    const made = this.element(of, keepThings, this.at);
    const body = made ? this.project.fragment(made, 'body') : null;
    const blocks = body ? readBody(body) : [];
    if (made) this.project.remove([made]);
    return blocks;
  }
}

/** Has what was cut said of it what was said of it where it stood, which lets go of it. */
function sayAgain(
  { project, from }: { project: Project; from: Project },
  into: string,
  of: ThingHeld,
) {
  const node = nodeOf(project, into, of.id);
  if (!of.within || !node || !putWithin(project, into, node, of.within.said)) return;
  if (from === project) letGo(project, of.element, of.within.ids);
}

/** So much of what is put on a page is within it at least, in points. */
const WITHIN = 20;

/** Whether what is held can be put on a page, or something that was copied elsewhere may be. */
export function canPaste({ pages }: Pick<On, 'pages'>, page: number): boolean {
  const { held } = clip;
  if (clip.isOlder && page <= pages.pages.length) return true;
  if (!held) return false;
  return Array.isArray(held.all) ? page <= pages.pages.length : !!pages.pages[page - 1]?.laid;
}

/** What was put on the pages: boxes, by their names, or an image, a table or an equation in a text, by its id; and the page to be seen. */
export interface Put {
  page: number;
  boxes: string[];
  thing?: string;
}

/** Puts what is held on a page, into what is selected there where it can go into that, or after the page. */
export async function pasteOn(on: On, page: number, selected?: Way | null): Promise<Put | null> {
  const { held } = clip;
  if (!held) return null;
  const { all } = held;
  return Array.isArray(all) ? pasteThings(on, page, all, selected) : pastePage(on, page, all);
}

/**
 * A text goes through its boxes on a page from back to front, where they say nothing else. Where they do, one more box
 * of it says that it comes after them.
 */
async function lastOf({ pages }: On, map: PageMap, carries: BoxSaid['carries']): Promise<BoxSaid> {
  const id = typeof carries === 'object' && 'element' in carries ? carries.element : null;
  const boxes = map.boxes.filter((box) =>
    id
      ? box.carries === 'element' && box.said === id
      : box.carries === 'text' && carries === 'text',
  );
  const told = await Promise.all(
    boxes.map((box) => pages.all({ page: map.number, box: box.name })),
  );
  const said = told.map((one) => (one?.look as BoxSaid | undefined)?.textOrder);
  if (!said.some((order) => typeof order === 'number')) return {};
  return { textOrder: Math.max(...said.map((order, i) => order ?? boxes[i].order ?? 0)) + 1 };
}

/** What is held as it was before it was put on pages where nothing that came of that is any more, as where it was undone. */
function asNow(held: Held): Held {
  const { before } = held;
  if (!before) return held;
  const { project, at, boxes, things } = before;
  const said = pagesSaid(project, at);
  const isThere = (name: string) =>
    !!drawnBy(project, name) ||
    Object.keys(said).some((design) => !!boxSaidAt(said, design, name, false));
  const isStill = boxes.some(isThere) || things.some((id) => !!project.whereIsThing(id));
  return isStill ? held : asNow(before.held);
}

/** Whether an image, a table or an equation that is put somewhere is the one that was cut, with what was said of it: not where it is there by now. */
const isSame = (project: Project, held: Held, one: ThingHeld) =>
  held.cut && !!one.id && !project.whereIsThing(one.id);

/** The image that is held, where it is one. */
function pictureOf({ portable: { elements } }: ThingHeld): PictureOf | null {
  const figure = elements[0].text.find((block) => block.kind === 'figure');
  return figure ? { ...figure, hash: figure.file, width: null } : null;
}

/**
 * Where what is held goes by what is selected: into a box, or a cell, or after something of a text. Not an image into the box
 * that shows the same, which is one more of it. Nothing where it gets a box of its own.
 */
function goesFor(
  project: Project,
  at: string,
  on: { map: PageMap; next: PageMap | null },
  way: Way,
  one: ThingHeld,
): Goes | null {
  if (stepOf(way) !== 'box') return afterSelected(project, on, way);
  const box = on.map.boxes.filter((box) => box.name === way.box?.name)[way.box?.nth ?? 0];
  const goes = box ? goesInto(project, at, on, box) : null;
  if (!goes || goes.into || !isPictureBox(goes.box)) return goes;
  const [is, has] = [pictureOf(one), imageOf(project, goes.box)?.node.getAttribute('file')];
  return is && has !== is.hash ? goes : null;
}

/** Puts an image, a table or an equation into a box, or into the text that stands in it. One step of undo. */
async function pasteInto(
  on: On,
  page: number,
  { box, into }: Goes,
  one: ThingHeld,
  held: Held,
): Promise<Put | null> {
  const { project, at, adjusting } = on;
  const same = isSame(project, held, one);
  const making = new Making(project, at);
  const again = (element: string) =>
    same && sayAgain({ project, from: held.from.project }, element, one);
  let thing: string | undefined;
  if (!(await making.asks(adjusting, !into && !isPictureBox(box)))) return null;
  project.checkpoint();
  making.begin();
  if (into) {
    const blocks = making.blocks(one.portable, same);
    blocksInto(project, into, blocks);
    again(into.element);
    thing = idOf(blocks);
  } else if (isPictureBox(box)) anotherImage(project, box, pictureOf(one)!);
  else {
    const element = making.element(one.portable, same);
    if (element) {
      again(element);
      project.transact(() => adjusting.isSaidOfBox({ carries: { element } }));
    }
  }
  project.checkpoint();
  const things = [thing ?? making.ids.get(one.id) ?? one.id];
  clip.held = { ...held, cut: false, before: { held, project, at, boxes: [], things } };
  return { page, boxes: thing ? [] : [box.name], thing };
}

async function pasteThings(
  on: On,
  page: number,
  all: readonly (BoxHeld | ThingHeld)[],
  selected?: Way | null,
): Promise<Put | null> {
  const { project, at, pages } = on;
  // Which elements are in a box, and where all stands, is told by the pages: those with what was done last.
  if (pages.madeWith < project.pagesChanged) await pages.refresh();
  const held = asNow(clip.held!);
  const there = await pages.map(page);
  const size = pages.pages[page - 1];
  if (!there || !size) return null;
  const [only] = all;
  if (selected && all.length === 1 && only.is === 'thing') {
    const next = page < pages.pages.length ? await pages.map(page + 1) : null;
    const goes = goesFor(project, at, { map: there, next }, selected, only);
    if (goes) return pasteInto(on, page, goes, only, held);
  }
  const { map, lay } = await pageToDrawOn(project, at, pages.key, there);
  const isBack = held.from.project === project && held.from.at === at && held.from.page === page;
  const times = isBack ? held.times + 1 : 0;
  const by = size.width * ASIDE * times;
  // Where the document has got another size of pages it is within them all the same.
  const stands = ({ x, y, width, height }: Rect): Rect => ({
    ...{ x: Math.min(x + by, size.width - WITHIN), y: Math.min(y + by, size.height - WITHIN) },
    ...{ width, height },
  });
  const making = new Making(project, at);
  const boxes: string[] = [];
  const last = await Promise.all(
    all.map((one) => (one.is === 'box' ? lastOf(on, map, one.carries) : {})),
  );
  const free = (id: string) => !(id in pages.boxed);
  const isMade = (one: BoxHeld | ThingHeld) =>
    one.is === 'thing' || (!!one.text && !making.isAgain(one, held.cut, free));
  if (!(await making.asks(on.adjusting, all.some(isMade)))) return null;
  // One after another, so that each finds what was made before it: between the two marks they are one step of undo.
  project.checkpoint();
  lay();
  making.begin();
  all.forEach((one, i) => {
    const rect = stands(one.rect);
    const order = inFront(map) + i;
    const same = one.is === 'thing' && isSame(project, held, one);
    const box = one.is === 'box' ? one : same ? one.box : null;
    const room = box ? roomOf(rect, box.said.turn, box.high) : rect;
    const { height, ...place } = placeSaid(map, size, room);
    const draw = (said: BoxSaid) => {
      const name = drawBox(project, at, map, { ...said, order });
      if (name) boxes.push(name);
    };
    if (one.is === 'box') {
      const carries = making.carries(one, held.cut, free);
      // A text that goes on in it comes there after the others that it has on the page.
      const goesOn = JSON.stringify(carries.carries) === JSON.stringify(one.carries);
      const order = goesOn ? last[i] : {};
      return draw({ ...one.said, ...place, ...(one.high ? { height } : {}), ...carries, ...order });
    }
    const look = { away: AWAY, ...box?.said, ...place, ...(box?.high ? { height } : {}) };
    const element = making.element(one.portable, same);
    if (!element) return;
    if (same) sayAgain({ project, from: held.from.project }, element, one);
    draw({ ...look, carries: { element } });
  });
  project.checkpoint();
  // What was cut is a copy from then on.
  const before = { held, project, at, boxes, things: [] };
  clip.held = { ...held, cut: false, times: isBack ? times : held.times, before };
  return { page, boxes };
}

/** A page put after another, with the design that it had, and its texts copied. */
async function pastePage(
  on: On,
  page: number,
  { design, boxes: had }: PageHeld,
): Promise<Put | null> {
  const { project, at, pages } = on;
  const what = laying('after');
  const laid = await pagesLay(pages.key, page, what);
  const made = laid && ownDesignIn(laid);
  if (!laid || !made) return null;
  const making = new Making(project, at);
  const boxes = { ...(design.boxes as Record<string, unknown> | undefined) };
  // The texts first, those with the most in them before what may stand in one of them.
  const many = (name: string) => manyOf(had.get(name)!);
  const isSameOnPages = (name: string) => (boxes[name] as BoxSaid).same === true;
  const names = Object.keys(boxes).filter((name) => {
    const one = had.get(name);
    if (!one) return false;
    const { carries } = (boxes[name] ?? {}) as BoxSaid;
    // The core tells what named something as waiting, to be told what it contains.
    const waits = typeof carries === 'object' && Object.values(carries).includes('');
    // One that waited for something on the page that was copied waits here too.
    return waits && (one.is === 'thing' || !!one.text);
  });
  const isMade = (name: string) => {
    const one = had.get(name)!;
    if (one.is === 'thing') return true;
    const isThere = isSameOnPages(name) && making.isHere(one.text!.id);
    return !isThere && !making.isAgain(one, false, () => false);
  };
  if (!(await making.asks(on.adjusting, names.some(isMade)))) return null;
  project.checkpoint();
  making.begin();
  for (const name of names.sort((a, b) => many(b) - many(a))) {
    const [one, said] = [had.get(name)!, boxes[name]];
    const again = making.onPage(one, isSameOnPages(name));
    if (again) boxes[name] = { ...(said as object), empty: false, ...again };
  }
  const say = { ...laid.say, [designPath(made)]: { ...design, boxes } };
  project.transact(() => {
    writeLaid(project, at, { ...laid, say });
    writeFollowing(project, at, what, laid, pages.pages[page - 1]?.laid);
  });
  project.checkpoint();
  return { page: laid.page, boxes: [] };
}
