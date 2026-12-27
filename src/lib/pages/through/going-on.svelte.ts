/**
 * *Go on in another box*: while a box is asked for that the text of another is to go on in, from the
 * action of that name or from the red sign at a box that is full. A box is pressed, one of those that it
 * can go on in (`open`), or one is drawn as any box is (`Drawing`), never on a page before the one it goes
 * on from; Escape gives it up, and so does a press beside the pages. What is said for it is in
 * `going-on.ts`. One step of undo; the box that it then goes on in is taken.
 */

import { untrack } from 'svelte';
import {
  pagesBoxes,
  type BoxOn,
  type CarriesSaid,
  type MapBox,
  type PageMap,
} from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { isDrawn, saidOf, type At } from '../adding/adding';
import { Drawing } from '../adding/drawing.svelte';
import type { Adjusting } from '../adjusting.svelte';
import { pageToDrawOn } from '../boxes/following';
import type { Rect } from '../drawn-boxes';
import type { Pages } from '../pages.svelte';
import type { Taking } from '../taking.svelte';
import { same, type Way } from '../ways';
import { keptOf, type Kept } from './all-boxes';
import { goesOn, goOnDrawn, goOnIn, hasText, openOn, textSaid, type From } from './going-on';
import { runningNumbered, runningOn } from './order';

/** A box that a text can go on in, where it stands. */
export interface Open extends Rect {
  page: number;
  name: string;
}

const isIn = ({ x, y, width, height }: Rect, at: At) =>
  at.x >= x && at.x <= x + width && at.y >= y && at.y <= y + height;

export class GoingOn extends Drawing {
  /** The box that a text goes on from, while another is asked for. */
  from = $state.raw<From | null>(null);
  /** The boxes on the pages in view that it can go on in. */
  open = $state.raw<readonly Open[]>([]);

  readonly #key: string;
  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #adjusting: Adjusting;
  readonly #project: Project;
  readonly #at: string;
  readonly #view: () => readonly number[];
  /** Rises with each time the open boxes are sought: only the last is kept. */
  #turn = 0;

  /** `view` tells the pages that are drawn. */
  constructor(
    key: string,
    pages: Pages,
    taking: Taking,
    adjusting: Adjusting,
    project: Project,
    at: string,
    view: () => readonly number[],
  ) {
    super(pages, taking, adjusting, project, at);
    this.#key = key;
    this.#pages = pages;
    this.#taking = taking;
    this.#adjusting = adjusting;
    this.#project = project;
    this.#at = at;
    this.#view = view;
  }

  /** Keeps the open boxes to the pages in view: called as the view is made. */
  override follow() {
    $effect(() => {
      const [from, view] = [this.from, this.#view()];
      void this.#pages.pages;
      untrack(() => void this.#seek(from, view));
    });
    $effect(() => () => this.#turn++);
  }

  /** A box is asked for that the text of a box is to go on in; that box is taken meanwhile. Whether it has one that can. */
  start(page: number, box: MapBox): boolean {
    const carries = goesOn(box);
    if (!carries) return false;
    this.giveUp();
    const way: Way = { page, box: { name: box.name, nth: 0 } };
    if (!same(this.#taking.taken, way)) void this.#taking.take(way);
    const map = this.#pages.mapNow(page);
    const text = map ? textSaid(this.#project, this.#at, map, box) : {};
    this.from = { page, name: box.name, carries, text };
    this.added = 'box';
    return true;
  }

  override giveUp() {
    super.giveUp();
    this.from = null;
    if (this.open.length) this.open = [];
  }

  // ---- by the pointer ----

  /** A text never goes back: nothing is drawn on a page before. */
  override begin(page: number, at: At, beside: boolean, free = false) {
    if (this.from && page >= this.from.page) super.begin(page, at, beside, free);
  }

  /** Nor is one put there. */
  override async put(page: number, middle: At) {
    if (this.from && page >= this.from.page) await super.put(page, middle);
  }

  /** The pointer is let go of: the text goes on in what was drawn, or in the box that was pressed. A press on nothing leaves it asked for. */
  override async end() {
    const [now, from] = [this.underway, this.from];
    this.underway = null;
    if (!now || !from) return;
    const map = await this.#pages.map(now.page);
    const size = this.#pages.pages[now.page - 1];
    if (!map || !size || this.from !== from) return;
    if (isDrawn(now.drawn)) {
      const drawn = saidOf('box', now.drawn, map, size);
      const there = await this.#orderOn(map, from.carries);
      const on = await pageToDrawOn(this.#project, this.#at, this.#key, map, from.carries);
      this.#done(map.number, from, () => {
        on.lay();
        const said = { map: on.map, drawn, now: there };
        return goOnDrawn(this.#project, this.#at, from, said, this.#pages);
      });
      return;
    }
    const box = (await this.#openOn(map, from)).findLast((one) => isIn(one, now.from));
    if (box) await this.into(map, box);
  }

  /** It goes on in a box of a page. */
  async into(map: PageMap, box: MapBox) {
    const from = this.from;
    if (!from) return;
    const now = await this.#orderOn(map, from.carries);
    const others = !hasText(box, from.carries) && box.said ? await this.#boxesOf(box.said) : [];
    this.#done(map.number, from, () => {
      goOnIn(this.#project, this.#at, from, { map, box, now, others }, this.#pages);
      return box.name;
    });
  }

  /** Says it, as one step of undo, and takes the box once the pages have been made with it. */
  #done(page: number, from: From, say: () => string | null) {
    if (this.from !== from) return;
    let name: string | null = null;
    this.#adjusting.change(() => (name = say()));
    this.giveUp();
    if (name) void this.#take(page, name, from.carries);
  }

  async #take(page: number, name: string, carries: CarriesSaid) {
    await this.#pages.refresh();
    const element = typeof carries === 'object' && 'element' in carries ? carries.element : null;
    // One that was drawn goes with a letter of its page, which may have come to another.
    const on = element ? (await this.#on(element)).find((one) => one.name === name) : null;
    void this.#taking.take({ page: on?.page ?? page, box: { name, nth: 0 } });
  }

  // ---- the boxes ----

  /** All boxes that an element stands in, in the order it goes through them. */
  async #on(element: string): Promise<BoxOn[]> {
    try {
      return await pagesBoxes(this.#key, element);
    } catch {
      return [];
    }
  }

  /** The same as they are kept. */
  async #boxesOf(element: string): Promise<Kept[]> {
    const on = await this.#on(element);
    await this.#pages.maps([...new Set(on.map((one) => one.page))]);
    return on.map(({ page, name, drawn }) => {
      const map = this.#pages.mapNow(page);
      const box = map?.boxes.find((one) => one.name === name);
      return map && box ? keptOf(map, box) : { page, name, ...(drawn ? { drawn } : {}) };
    });
  }

  /** The boxes of a page that a text goes through, by their names, in its order. */
  async #orderOn(map: PageMap, carries: CarriesSaid): Promise<string[]> {
    if (typeof carries === 'object' && 'element' in carries) {
      const on = await this.#on(carries.element);
      return on.filter((one) => one.page === map.number).map((one) => one.name);
    }
    if (carries !== 'text')
      return map.boxes.filter((box) => hasText(box, carries)).map((box) => box.name);
    const told = await Promise.all(
      runningOn(map).map((box) => this.#pages.all({ page: map.number, box: box.name })),
    );
    const looks = told.map((one) => one?.look);
    return runningNumbered(map, looks).map((one) => one.name);
  }

  async #openOn(map: PageMap, from: From): Promise<MapBox[]> {
    const firsts = new Map<string, BoxOn | undefined>();
    for (const { said, carries } of map.boxes)
      if (carries === 'element' && said && !firsts.has(said))
        firsts.set(said, (await this.#on(said))[0]);
    return openOn(map, from, (element) => firsts.get(element));
  }

  async #seek(from: From | null, view: readonly number[]) {
    const turn = ++this.#turn;
    if (!from) return;
    const wanted = view.filter((n) => n >= from.page);
    await this.#pages.maps(wanted);
    const out: Open[] = [];
    for (const n of wanted) {
      const map = this.#pages.mapNow(n);
      if (!map) continue;
      for (const { name, x, y, width, height } of await this.#openOn(map, from))
        out.push({ page: n, name, x, y, width, height });
    }
    if (turn === this.#turn) this.open = out;
  }
}
