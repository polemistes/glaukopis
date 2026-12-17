/**
 * What goes on in a view of pages of what is dragged onto them and of the
 * boxes a text runs through (the plan of the new typesetting, step 19,
 * sketches 18 to 21b), held while the pages are shown; `Through.svelte`
 * shows it.
 *
 * - **An element dragged onto the pages**, from the list, the text or its
 *   outline beside, or out of the text it stands in on the pages: over a box
 *   that is there, that box is marked to contain it; let go, it does. Where
 *   no box is, one is drawn that contains it, and is then taken
 *   (`dropping.ts`).
 * - **An image of the library dragged onto a box that waits for one** (sketch
 *   35), or one that has a picture of the design's own: let go, the box
 *   has it, as the design's own. Nowhere else on the pages is it taken.
 * - **The boxes of a text**, while a box is taken that contains an element,
 *   or the running text where that has more boxes than one on a page: the
 *   others are outlined and numbered in the order the text runs, and the bar
 *   says which of them this is (`order.ts`). What is said of all of them is
 *   said by `Adjusting`, which reads them here (`all-boxes.ts`).
 * - **Another order, said by hand**: what is taken is let go of, and the
 *   boxes are pressed in the order the text is to run, until it is done; the
 *   whole is one step of undo, and the box is taken again.
 */

import { untrack } from 'svelte';
import { pagesBoxes, type BoxOn, type PageMap } from '$lib/api/pages';
import { elementName } from '$lib/pages/told';
import type { Project } from '$lib/project/model/project.svelte';
import type { DragPayload, DropEvent } from '$lib/ui/drag.svelte';
import type { Adjusting } from '../adjusting.svelte';
import { drawBox, type Rect } from '../drawn-boxes';
import type { Pages } from '../pages.svelte';
import type { Point, Taking } from '../taking.svelte';
import { stepOf, thereOn, type Way } from '../ways';
import { keptOf, type BoxesOfText, type Kept } from './all-boxes';
import { textOf } from './text-of';
import { pictures } from '$lib/figures/pictures.svelte';
import {
  boxUnder,
  elementDragged,
  elementTaken,
  giveBox,
  giveToBox,
  imageDragged,
  imageFileDragged,
  takesImage,
  newBoxAt,
  newBoxSaid,
  ofDocument,
  OUT_OF_THE_TEXT,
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
  /** Rises with each time the boxes are sought: only the last is kept. */
  #turn = 0;

  constructor(
    project: Project,
    projectId: string,
    at: string,
    key: string,
    pages: Pages,
    taking: Taking,
    adjusting: Adjusting,
  ) {
    this.#project = project;
    this.#projectId = projectId;
    this.#at = at;
    this.#key = key;
    this.#pages = pages;
    this.#taking = taking;
    this.#adjusting = adjusting;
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

  #clear() {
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
      return { ...kept, x, y, width, height, number: i + 1 };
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

  /** The element that is dragged, where these pages take it. */
  dragged(payload: DragPayload): string | null {
    return elementDragged(payload, this.#project, this.#projectId, this.#at);
  }

  /** The image of the library that is dragged, by its file, where it is one. */
  image(payload: DragPayload): string | null {
    return imageDragged(payload, (hash) => !!pictures.get(hash));
  }

  /** Whether these pages take what is dragged: an element of the document, or an image for a box that waits for one. */
  takes(payload: DragPayload): boolean {
    return !!this.dragged(payload) || !!this.image(payload) || !!imageFileDragged(payload);
  }

  /**
   * Where an image that is dragged would go at a point of a page: a box that
   * takes one, and nowhere else. An image of the library by its file, or one
   * of this computer, from outside Glaukopis, by its path.
   */
  #imageAt(event: DropEvent, scale: number) {
    const hash = this.image(event.payload);
    const path = hash ? null : imageFileDragged(event.payload);
    const point = (hash || path) && this.#pointOf(event.x, event.y, scale);
    if (!point) return null;
    const map = this.#pages.mapNow(point.page);
    if (!map) {
      void this.#pages.map(point.page);
      return null;
    }
    const box = boxUnder(map, point.x, point.y);
    return box && takesImage(box) ? { hash, path, point, map, box } : null;
  }

  /** The box under it is given the image that was let go of over it, as the design's own. One step of undo; the box is taken. */
  async #dropImage(event: DropEvent, scale: number) {
    const at = this.#imageAt(event, scale);
    if (!at) return;
    const { point, map, box } = at;
    // The image a figure of it would show: itself, or a copy in a kind every document holds. One from outside is
    // taken into the library first, as one added by Add is.
    const picture = at.hash
      ? await pictures.forFigure(at.hash)
      : at.path
        ? await pictures.addFile(at.path)
        : null;
    if (!picture) return;
    const carries = {
      image: { file: picture.hash, extension: picture.extension, alt: picture.alt },
    };
    const taken = this.#taking.taken;
    const isTaken =
      !!taken &&
      stepOf(taken) === 'box' &&
      taken.page === map.number &&
      taken.box?.name === box.name;
    if (isTaken) this.#adjusting.sayOfBox({ carries });
    else this.#adjusting.change(() => giveBox(this.#project, this.#at, map, box, carries));
    this.#taking.take({ page: point.page, box: { name: box.name, nth: 0 } });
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
    const box = boxUnder(map, point.x, point.y);
    return { id, point, map, size, box };
  }

  /** What is dragged is over the pages, or has left them where nothing is given. */
  dragOver(event: DropEvent | null, scale: number) {
    const image = event && this.#imageAt(event, scale);
    if (image) {
      const { point, box } = image;
      const name = image.hash
        ? (pictures.get(image.hash)?.name ?? '')
        : (image.path?.split(/[\\/]/).pop() ?? '');
      const area = { x: box.x, y: box.y, width: box.width, height: box.height };
      this.over = { page: point.page, area, name, box: box.name };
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

  /**
   * What is dragged is let go of over the pages: the box under it contains
   * it, or one is drawn there that does. One step of undo; once the pages
   * are made with it, that box is taken.
   */
  async drop(event: DropEvent, scale: number) {
    if (this.image(event.payload) || imageFileDragged(event.payload)) {
      this.over = null;
      await this.#dropImage(event, scale);
      return;
    }
    const at = this.#dropAt(event, scale);
    this.over = null;
    if (!at) return;
    const { id, point, map, size, box } = at;
    const name = box ? this.#give(map, box.name, id) : this.#draw(map, size, point, id);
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

  /** Has a box that is there contain an element: the one that is taken as anything is said of it. */
  #give(map: PageMap, name: string, id: string): string | null {
    const taken = this.#taking.taken;
    const box = map.boxes.find((one) => one.name === name);
    if (!box) return null;
    const isTaken =
      !!taken && stepOf(taken) === 'box' && taken.page === map.number && taken.box?.name === name;
    if (isTaken) this.#adjusting.sayOfBox({ carries: { element: id } });
    else this.#adjusting.change(() => giveToBox(this.#project, this.#at, map, box, id));
    return name;
  }

  /** Draws a box that contains an element, where it was dropped. */
  #draw(map: PageMap, size: { width: number; height: number }, point: Point, id: string) {
    const place = newBoxAt(map, size, point.x, point.y);
    let name: string | null = null;
    this.#adjusting.change(() => {
      name = drawBox(this.#project, this.#at, map, newBoxSaid(map, size, place, id));
    });
    return name;
  }

  /**
   * What is dragged where the pointer is pressed on what is taken, where that
   * is an element of the document: it is taken out of the text it stands in.
   * Nothing where it is not that.
   */
  dragOut(point: Point): DragPayload | null {
    const way = this.#taking.taken;
    const id = elementTaken(way);
    if (!way || !id || !ofDocument(this.#project, this.#at, id)) return null;
    const map = this.#pages.mapNow(point.page);
    const size = this.#pages.pages[point.page - 1];
    if (!map || !size || !thereOn(way, map, size).some((there) => within(there.area, point)))
      return null;
    const label = elementName({ project: this.#project, called: this.#pages.called }, id);
    return { kind: OUT_OF_THE_TEXT, data: { project: this.#projectId, ids: [id] }, label };
  }
}
