/**
 * What goes on in a view of pages of what is dragged onto them and of the
 * boxes a text runs through, held while the pages are shown;
 * `Through.svelte` shows it.
 *
 * - **An element dragged onto the pages**, from the list, the text or its
 *   outline beside, where it is in no other text on them: over a box that is
 *   there, that box is marked to contain it; let go, it does. Where no box is,
 *   one is drawn that contains it, and is then taken (`dropping.ts`).
 * - **An image dragged onto the pages**, from the files, the images of the document or
 *   from outside Glaukopis, goes into what it is let go of over (`adding/into.ts`): into a box
 *   that contains nothing, in an element made of it; in the place of the image that a box
 *   shows; into a text, at the line that is shown. Beside all of these it gets a box, with an element of its own.
 * - **The boxes of a text**, while a box is taken that contains an element,
 *   or the running text where that has more boxes than one on a page: the
 *   others are outlined and numbered in the order the text runs, and the panel
 *   says which of them this is (`order.ts`), and goes to the one before and the
 *   one after. A line from each to the next is shown where this computer is set
 *   to have it (`pagesBetween`). What is said of all of them is
 *   said by `Adjusting`, which reads them here (`all-boxes.ts`). An image that
 *   comes on several pages is gone through in the same way, and nothing more.
 * - **Another order, said by hand**: what is taken is let go of, and the
 *   boxes are pressed in the order the text is to run, until it is done; the
 *   whole is one step of undo, and the box is taken again.
 */

import { untrack } from 'svelte';
import { pagesBoxes, type BoxOn, type BoxSaid, type MapBox, type PageMap } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import type { DragPayload, DropEvent } from '$lib/ui/drag.svelte';
import type { Adjusting } from '../adjusting.svelte';
import { newForBox } from '$lib/document/boxes';
import { saidOf } from '../adding/adding';
import { goesAt, type Goes, type On } from '../adding/into';
import { anotherImage, blocksInto, elementWith, figureIn, type PictureOf } from '../adding/picture';
import { ASIDE, usualAt } from '../adding/usual';
import { elementsOf } from '../boxes/contained';
import { pageToDrawOn } from '../boxes/following';
import { goesOnWhereFull, sameOnMany } from '../boxes/same';
import { takenOut } from '../boxes/staying';
import { drawBox, inFront, type Rect } from '../drawn-boxes';
import type { Pages } from '../pages.svelte';
import type { Paper } from '../snapping';
import type { Point, Taking } from '../taking.svelte';
import { elementName } from '../told';
import { isPictureBox, stepOf, thereOn, type Way } from '../ways';
import { keptOf, type BoxesOfText, type Kept } from './all-boxes';
import { textOf } from './text-of';
import { imagesDragged } from '$lib/files/dragged';
import { pictures } from '$lib/files/pictures.svelte';
import {
  boxUnder,
  elementDragged,
  giveImage,
  giveToBox,
  imageFilesDragged,
  newBoxAt,
  newBoxSaid,
} from './dropping';
import {
  orderSaid,
  press,
  runningNumbered,
  runningOn,
  sayOrder,
  shownNumbers,
  type Numbered,
} from './order';

/** Where what is dragged would go: into a box that is there, or one drawn at this place. */
export interface DropShown {
  page: number;
  area: Rect;
  /** What is dragged, by the name of the element. */
  name: string;
  /** The box that is there, by its name; nothing where one is to be drawn. */
  box?: string;
  /** It goes into a text: the area is the line that it comes at. */
  line?: boolean;
}

/** The order of the boxes of a text, as it is being said. */
interface Ordering {
  boxes: readonly Numbered[];
  pressed: readonly Numbered[];
  /** What was taken, to be taken again when it is done. */
  way: Way;
  /** Of the running text, the page whose boxes are ordered. */
  running: boolean;
}

/** Whether a point of a page is within a part of it. */
const within = (area: Rect, { x, y }: Pick<Point, 'x' | 'y'>) =>
  x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height;

export class Through implements BoxesOfText {
  /** The boxes of the text of the box that is taken, numbered, on all pages; nothing where there are not several. */
  numbered = $state.raw<readonly Numbered[]>([]);
  /** Of an element, all boxes that contain it, as they are kept. */
  boxes = $state.raw<readonly Kept[]>([]);
  of = $state.raw<{ number: number; count: number } | null>(null);
  /** Of a box with an image, all boxes that show it, where there are several. */
  #shows = $state.raw<readonly BoxOn[]>([]);
  /** Where what is dragged would go, while it is over a page. */
  over = $state.raw<DropShown | null>(null);
  ordering = $state.raw<Ordering | null>(null);

  readonly #project: Project;
  readonly #projectId: string;
  readonly #at: string;
  readonly #key: string;
  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #adjusting: Adjusting;
  readonly #show: (page: number, area: Rect) => void;
  /** Rises with each time the boxes are sought: only the last is kept. */
  #turn = 0;

  /** `show` brings a part of a page into view. */
  constructor(
    project: Project,
    projectId: string,
    at: string,
    key: string,
    pages: Pages,
    taking: Taking,
    adjusting: Adjusting,
    show: (page: number, area: Rect) => void,
  ) {
    this.#project = project;
    this.#projectId = projectId;
    this.#at = at;
    this.#key = key;
    this.#pages = pages;
    this.#taking = taking;
    this.#adjusting = adjusting;
    this.#show = show;
  }

  /** Follows what is taken and the pages, while the view is shown: called as a component is made. */
  follow() {
    $effect(() => {
      void [this.#taking.taken, this.#taking.maps, this.#pages.pages];
      untrack(() => void this.#seek());
    });
    $effect(() => {
      this.#adjusting.through = this;
      return () => {
        this.#turn++;
        if (this.#adjusting.through === this) this.#adjusting.through = null;
      };
    });
  }

  // ---- the boxes of a text ----

  get ofImage(): boolean {
    return this.#shows.length > 0;
  }

  #clear() {
    if (this.#shows.length) this.#shows = [];
    if (this.numbered.length) this.numbered = [];
    if (this.boxes.length) this.boxes = [];
    this.of = null;
  }

  /** Finds the boxes of the text of what is taken, and numbers them. */
  async #seek() {
    const turn = ++this.#turn;
    // While their order is said, they stay as they were.
    if (this.ordering) return;
    const way = this.#taking.taken;
    const map = way && stepOf(way) === 'box' ? await this.#pages.map(way.page) : null;
    const size = way && this.#pages.pages[way.page - 1];
    const box = map && size && way ? thereOn(way, map, size)[0]?.box : undefined;
    if (turn !== this.#turn) return;
    if (!way || !map || !box) return this.#clear();
    if (isPictureBox(box) && textOf(box)) return this.#ofImage(way, textOf(box)!, turn);
    // What is the same on every page that has it runs through no boxes.
    const told = textOf(box) ? await this.#pages.all({ page: way.page, box: box.name }) : null;
    if (turn !== this.#turn) return;
    if (told?.look?.same === true) return this.#clear();
    const element = textOf(box);
    const found = element
      ? await this.#ofElement(element)
      : box.carries === 'text'
        ? await this.#running([...new Set([way.page, ...this.#taking.maps.keys()])])
        : null;
    if (turn !== this.#turn || this.ordering) return;
    if (!found) return this.#clear();
    this.boxes = element ? found : [];
    const one = found.find((other) => other.page === way.page && other.name === box.name);
    // Of the running text, the boxes of the page it is taken on.
    const count = element ? found.length : found.filter((other) => other.page === way.page).length;
    const several = count > 1;
    this.numbered = several ? found : [];
    this.of = several && one ? { number: one.number, count } : null;
  }

  /** Finds the boxes that show an image: which of them is taken, and how many there are. */
  async #ofImage(way: Way, element: string, turn: number) {
    const on = await pagesBoxes(this.#key, element).catch(() => []);
    if (turn !== this.#turn) return;
    this.#clear();
    const at = on.findIndex(({ page, name }) => page === way.page && name === way.box!.name);
    if (at < 0 || on.length < 2) return;
    this.#shows = on;
    this.of = { number: at + 1, count: on.length };
  }

  /** All boxes that an element stands in, in the order it goes through them, as they are kept. */
  async #ofElement(element: string): Promise<Numbered[] | null> {
    let on: BoxOn[];
    try {
      on = await pagesBoxes(this.#key, element);
    } catch {
      return null;
    }
    await this.#pages.maps([...new Set(on.map((box) => box.page))]);
    return on.map((box, i) => {
      const map = this.#pages.mapNow(box.page);
      const there = map?.boxes.find((one) => one.name === box.name);
      const kept: Kept =
        map && there
          ? keptOf(map, there)
          : { page: box.page, name: box.name, ...(box.drawn ? { drawn: true } : {}) };
      const { x, y, width, height } = box;
      const empty = box.empty ? { empty: true } : {};
      return { ...kept, ...empty, x, y, width, height, number: i + 1 };
    });
  }

  /** The boxes of the running text on some pages, numbered on each where there are several. */
  async #running(pages: readonly number[]): Promise<Numbered[]> {
    const out: Numbered[] = [];
    for (const n of [...pages].sort((a, b) => a - b)) {
      const map = this.#pages.mapNow(n) ?? (await this.#pages.map(n));
      const boxes = map ? runningOn(map) : [];
      if (!map || boxes.length < 2) continue;
      const told = await Promise.all(
        boxes.map((box) => this.#pages.all({ page: n, box: box.name })),
      );
      out.push(
        ...runningNumbered(
          map,
          told.map((one) => one?.look),
        ),
      );
    }
    return out;
  }

  /** The box before the one that is taken, or the one after it, is taken, and its page shown. */
  go(way: -1 | 1) {
    const taken = this.#taking.taken;
    const all: readonly BoxOn[] = this.#shows.length ? this.#shows : this.numbered;
    const at = all.findIndex((box) => box.page === taken?.page && box.name === taken.box?.name);
    const to = at < 0 ? undefined : all[at + way];
    if (!to) return;
    void this.#taking.take({ page: to.page, box: { name: to.name, nth: 0 } });
    this.#show(to.page, to);
  }

  // ---- another order ----

  /** Asks for the boxes in the order the text is to run through them: what is taken is let go of meanwhile. */
  order() {
    const way = this.#taking.taken;
    if (!way || !this.numbered.length) return;
    const running = !this.boxes.length;
    const boxes = running ? this.numbered.filter((box) => box.page === way.page) : this.numbered;
    this.ordering = { boxes, pressed: [], way, running };
    this.#taking.letGo();
  }

  /** The numbers the boxes are shown with while their order is said: none where one is not yet pressed. */
  get shown(): readonly (number | null)[] {
    const ordering = this.ordering;
    return ordering ? shownNumbers(ordering.boxes, ordering.pressed) : [];
  }

  /** A point of a page is pressed while the order is said: the box there comes next, or is taken out again. Whether it was such. */
  pressAt(point: Point): boolean {
    const ordering = this.ordering;
    if (!ordering) return false;
    const box = ordering.boxes.findLast((one) => one.page === point.page && within(one, point));
    if (box) this.ordering = { ...ordering, pressed: press(ordering.pressed, box) };
    return true;
  }

  /** The order that was pressed is said, as one step of undo, and the box is taken again. */
  done() {
    const ordering = this.ordering;
    if (!ordering) return;
    if (ordering.pressed.length) {
      const order = orderSaid(ordering.boxes, ordering.pressed);
      this.#adjusting.change(() => sayOrder(this.#project, this.#at, ordering.boxes, order));
    }
    this.#end(ordering);
  }

  /** What was said of the order by hand is said no more: the text runs in the order of the pages. */
  byPages() {
    const ordering = this.ordering;
    if (!ordering) return;
    this.#adjusting.change(() => sayOrder(this.#project, this.#at, ordering.boxes, null));
    this.#end(ordering);
  }

  /** Nothing is said, and the box is taken again. */
  giveUp() {
    if (this.ordering) this.#end(this.ordering);
  }

  #end(ordering: Ordering) {
    this.ordering = null;
    this.#taking.take(ordering.way);
  }

  // ---- what is dragged onto the pages ----

  /** The element that is dragged, where these pages take it: it is in no other text on them. */
  dragged(payload: DragPayload): string | null {
    const id = elementDragged(payload, this.#project, this.#projectId, this.#at);
    // Asked again and again while it is dragged, of the same.
    if (id !== this.#asked?.id || this.#asked.pages !== this.#pages.pages)
      this.#asked = { id, pages: this.#pages.pages, free: !!id && this.#isFree(id) };
    return this.#asked.free ? id : null;
  }
  #asked: { id: string | null; pages: unknown; free: boolean } | null = null;

  #isFree(id: string): boolean {
    const about = { project: this.#project, at: this.#at, called: this.#pages.called };
    return !!elementsOf(about).find((row) => row.id === id)?.free;
  }

  /** Whether these pages take what is dragged: an element of the document, or images, of the library or of this computer. */
  takes(payload: DragPayload): boolean {
    return !!this.dragged(payload) || this.#isImage(payload);
  }
  #isImage = (payload: DragPayload) =>
    imagesDragged(payload).length > 0 || imageFilesDragged(payload).length > 0;

  /** Where an image that is dragged would go at a point of a page; nothing beside the pages, and while their maps are not there yet. */
  #imageAt(point: Point | null) {
    if (!point) return null;
    const on = this.#onNow(point.page);
    const size = this.#pages.pages[point.page - 1];
    return on && size
      ? { point, on, size, goes: goesAt(this.#project, this.#at, on, point) }
      : null;
  }
  /** A page and the one after it, whose maps are asked for where they are not there. */
  #onNow(page: number): On | null {
    const pages = this.#pages;
    const [map, next] = [pages.mapNow(page), pages.mapNow(page + 1)];
    const isLast = page >= pages.pages.length;
    if (map && (next || isLast)) return { map, next: next ?? null };
    void pages.maps(isLast ? [page] : [page, page + 1]);
    return null;
  }

  /** Images that were let go of are put where they were: one step of undo, and what has them is taken. A box has the first, and the others get boxes of their own beside it. */
  async #dropImages(event: DropEvent, scale: number) {
    const point = this.#pointOf(event.x, event.y, scale);
    // Let go of at once, or while the pages are made anew, their maps may not be there yet.
    if (point) await this.#pages.maps([point.page, point.page + 1]);
    const at = this.#imageAt(point);
    if (!at) return;
    // The images that figures of them would show: themselves, or copies in a kind every document holds. Those from
    // outside are taken into the library first, as one added by Add is.
    const all: PictureOf[] = [];
    const took = (picture: PictureOf | null) => picture && all.push(picture);
    for (const hash of imagesDragged(event.payload)) took(await pictures.forFigure(hash));
    for (const path of imageFilesDragged(event.payload)) took(await pictures.addFile(path));
    if (!all.length) return;
    const { goes, on, size } = at;
    if (goes?.into) return this.#intoText(goes, all, at.point.page);
    const [project, box, names] = [this.#project, goes?.box, [] as string[]];
    const own = box ? all.slice(1) : all;
    const isMade = !!own.length || (!!box && !isPictureBox(box));
    const { newTexts } = this.#adjusting;
    if (isMade && !(await newTexts.placed())) return;
    const draws = own.length
      ? await this.#boxesFor(on.map, size, at.point, own, box ? 1 : 0)
      : null;
    this.#adjusting.change(() => {
      const under = isMade ? newTexts.under() : undefined;
      if (box) {
        const [picture] = all;
        if (isPictureBox(box)) anotherImage(project, box, picture);
        else {
          const element = newForBox(project, this.#at, elementWith(picture), under);
          this.#giveImage(on.map, box, element);
        }
        names.push(box.name);
      }
      names.push(...(draws?.(under) ?? []));
    });
    await this.#pages.refresh();
    if (names.length) await this.#taking.takeNamed(names, at.point.page);
  }

  /** Puts images into a text, one after the other, and takes the last of them once the pages have it. */
  async #intoText({ into }: Goes, all: readonly PictureOf[], page: number) {
    const project = this.#project;
    const blocks = all.flatMap((picture) => figureIn(project, into!, picture));
    this.#adjusting.change(() => blocksInto(project, into!, blocks));
    const last = blocks.findLast((block) => block.kind === 'figure');
    if (last) await this.#taking.takeThing(last.id, page);
  }

  /** Draws a box for each of some images as part of a change, the first with its middle so many steps aside of where it was let go of, and the others after that; and gives their names. */
  async #boxesFor(
    map: PageMap,
    size: Paper,
    point: Point,
    all: readonly PictureOf[],
    from: number,
  ): Promise<(under?: string) => string[]> {
    const [project, at] = [this.#project, this.#at];
    const on = await pageToDrawOn(project, at, this.#key, map, 'nothing');
    return (under) => {
      on.lay();
      return all.flatMap((picture, i) => {
        const by = (from + i) * ASIDE * size.width;
        const rect = usualAt('picture', map, size, { x: point.x + by, y: point.y + by }, picture);
        const said = saidOf('picture', { rect }, on.map, size);
        const element = newForBox(project, at, elementWith(picture), under);
        const order = inFront(on.map) + i;
        return drawBox(project, at, on.map, { ...said, carries: { element }, order }) ?? [];
      });
    };
  }

  /** Where on which page a point of the window is, in points; nothing where no page is there. */
  #pointOf(x: number, y: number, scale: number): Point | null {
    const page = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-page]');
    const n = Number(page?.dataset.page);
    if (!page || !n) return null;
    const at = page.getBoundingClientRect();
    return { page: n, x: (x - at.left) / scale, y: (y - at.top) / scale };
  }

  /** Where what is dragged would go at a point of a page, as it is shown; nothing where its map is not there yet. */
  #dropAt(event: DropEvent, scale: number) {
    const id = this.dragged(event.payload);
    const point = id && this.#pointOf(event.x, event.y, scale);
    if (!id || !point) return null;
    const map = this.#pages.mapNow(point.page);
    const size = this.#pages.pages[point.page - 1];
    if (!map || !size) {
      void this.#pages.map(point.page);
      return null;
    }
    // No element stands in a box on its own pages.
    if (size.on && this.#project.pathTo(size.on).includes(id)) return null;
    const box = boxUnder(map, point.x, point.y);
    return { id, point, map, size, box };
  }

  /** What is dragged is over the pages, or has left them where nothing is given. */
  dragOver(event: DropEvent | null, scale: number) {
    if (event && this.#isImage(event.payload)) {
      this.over = this.#imageOver(event, scale);
      return;
    }
    const at = event && this.#dropAt(event, scale);
    if (!at) {
      this.over = null;
      return;
    }
    const { id, point, map, size, box } = at;
    const name = elementName({ project: this.#project, called: this.#pages.called }, id);
    const area = box
      ? { x: box.x, y: box.y, width: box.width, height: box.height }
      : newBoxAt(map, size, point.x, point.y);
    this.over = { page: point.page, area, name, ...(box ? { box: box.name } : {}) };
  }

  /** Where an image that is dragged would go, as it is shown. */
  #imageOver(event: DropEvent, scale: number): DropShown | null {
    const at = this.#imageAt(this.#pointOf(event.x, event.y, scale));
    if (!at) return null;
    const { goes, on, point, size } = at;
    const { page } = point;
    const [hash] = imagesDragged(event.payload);
    const [path] = imageFilesDragged(event.payload);
    const known = pictures.get(hash);
    const name = known?.name ?? path?.split(/[\\/]/).pop() ?? '';
    if (goes?.into) return { page, area: goes.into.line, name: '', box: goes.box.name, line: true };
    if (!goes) return { page, area: usualAt('picture', on.map, size, point, known), name };
    const { x, y, width, height } = goes.box;
    return { page, area: { x, y, width, height }, name, box: goes.box.name };
  }

  /**
   * What is dragged is let go of over the pages: the box under it contains
   * it, or one is drawn there that does. One step of undo; once the pages
   * are made with it, that box is taken.
   */
  async drop(event: DropEvent, scale: number) {
    if (this.#isImage(event.payload)) {
      this.over = null;
      await this.#dropImages(event, scale);
      return;
    }
    const at = this.#dropAt(event, scale);
    this.over = null;
    if (!at) return;
    const { id, point, map, size, box } = at;
    const name = box ? await this.#contain(map, box, id) : await this.#draw(map, size, point, id);
    if (!name) return;
    await this.#pages.refresh();
    let on: BoxOn[] = [];
    try {
      on = await pagesBoxes(this.#key, id);
    } catch {
      // Taken where it was drawn.
    }
    const page = on.find((one) => one.name === name)?.page ?? point.page;
    this.#taking.take({ page, box: { name, nth: 0 } });
  }

  /** Has a box that is there contain an element of the document, and what was drawn beside the text of that stay on its page. */
  async #contain(map: PageMap, box: MapBox, id: string) {
    const [project, at, { name }] = [this.#project, this.#at, box];
    if (this.#isTaken(map, name)) {
      await this.#adjusting.contain(id);
      return name;
    }
    const others = await takenOut(project, at, this.#pages, id, name);
    const give = (more: BoxSaid) =>
      this.#adjusting.change(() => {
        others();
        giveToBox(project, at, map, box, id, more);
      });
    const same = map.own ? {} : sameOnMany(project, at, box, map.design);
    give(same);
    if (same.same) await goesOnWhereFull(project, this.#pages, name, () => give({}));
    return name;
  }

  #isTaken(map: PageMap, name: string): boolean {
    const { taken } = this.#taking;
    return (
      !!taken && stepOf(taken) === 'box' && taken.page === map.number && taken.box?.name === name
    );
  }

  /** Has a box that is there contain an element with an image: the one that is taken as anything is said of it. */
  #giveImage(map: PageMap, box: MapBox, id: string) {
    if (this.#isTaken(map, box.name)) this.#adjusting.sayOfBox({ carries: { element: id } });
    else giveImage(this.#project, this.#at, map, box, id, this.#pages);
  }

  /** Draws a box that contains an element, where it was dropped. */
  async #draw(map: PageMap, size: { width: number; height: number }, point: Point, id: string) {
    const said = newBoxSaid(map, size, newBoxAt(map, size, point.x, point.y), id);
    const on = await pageToDrawOn(this.#project, this.#at, this.#key, map, said.carries);
    const others = await takenOut(this.#project, this.#at, this.#pages, id);
    let name: string | null = null;
    this.#adjusting.change(() => {
      others();
      on.lay();
      name = drawBox(this.#project, this.#at, on.map, said);
    });
    return name;
  }
}
