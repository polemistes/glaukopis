/**
 * What is taken of the pages in a view, and what a click would take (the
 * plan of the new typesetting, step 9). What can be taken, and the way to
 * it, is in `ways.ts`; here it is held while the pages are shown, with the
 * maps of those in view, on which it is marked out, and with how it is set.
 *
 * What is taken stays taken while the pages are made anew, as long as the
 * text it came from is the same: so that an adjustment can be followed by
 * the next. Where the writer has changed that text, it is let go of.
 */

import { untrack } from 'svelte';
import type { PageMap, PageOf, TextLook } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { followed } from './laid';
import type { Pages } from './pages.svelte';
import { inwards, renewed, same, stepOf, wayAt, type Way } from './ways';

/** A point of a page, in points from its top left corner. */
export interface Point {
  page: number;
  x: number;
  y: number;
}

export class Taking {
  taken = $state.raw<Way | null>(null);
  /** What a click where the pointer is would take; nothing where that is taken already. */
  next = $state.raw<Way | null>(null);
  /** Where what is taken was clicked. */
  point = $state.raw<Point | null>(null);
  /** The maps of the pages in view, as far as they have come; only while something is taken. */
  maps = $state.raw<ReadonlyMap<number, PageMap>>(new Map());
  /** How the text is set that is taken, or the word of it; nothing of what is no text, or before it has come. */
  look = $state.raw<TextLook | null>(null);

  readonly #pages: Pages;
  readonly #project: Project;
  #view: readonly number[] = [];
  #were: readonly PageOf[] = [];
  /** What the text was that what is taken came from, by its stamp. */
  #text: string | null = null;
  /** Rises with everything taken: what was asked for before is then no longer waited for. */
  #turn = 0;

  constructor(pages: Pages, project: Project) {
    this.#pages = pages;
    this.#project = project;
  }

  /** Follows the pages as they are made anew, while what calls it is shown: called as a component is made. */
  follow() {
    $effect(() => {
      const now = this.#pages.pages;
      untrack(() => void this.#renew(now));
    });
    $effect(() => () => this.#turn++);
  }

  /** The pages that are in view. */
  see(view: readonly number[]) {
    this.#view = view;
    if (this.taken) void this.#read();
  }

  // ---- by the pointer ----

  /** The whole way to what is under a point, where the map of its page is there. */
  #at({ page, x, y }: Point): Way | null {
    const map = this.#pages.mapNow(page);
    const size = this.#pages.pages[page - 1];
    return map && size ? wayAt(map, size, x, y) : null;
  }

  /** The pointer is over a point of a page. */
  async over(point: Point) {
    if (!this.#pages.mapNow(point.page)) {
      const turn = this.#turn;
      await this.#pages.map(point.page);
      if (turn !== this.#turn) return;
    }
    const to = this.#at(point);
    const next = to && inwards(this.taken, to);
    if (same(next, this.next) && next?.page === this.next?.page) return;
    this.next = next && !same(next, this.taken) ? next : null;
  }

  /** The pointer is over no page. */
  out() {
    this.next = null;
  }

  /** A point of a page was clicked: what is there is taken, or what is a step further in. */
  async press(point: Point) {
    const turn = ++this.#turn;
    if (!(await this.#pages.map(point.page)) || turn !== this.#turn) return;
    const to = this.#at(point);
    if (!to) return;
    this.point = point;
    this.take(inwards(this.taken, to));
  }

  // ---- what is taken ----

  take(way: Way) {
    this.#turn++;
    this.next = null;
    const element = way.thing?.place.element;
    this.#text = element ? this.#project.stampOf(element) : null;
    this.#were = this.#pages.pages;
    if (!way.thing || !same(way, this.taken)) this.look = null;
    this.taken = way;
    void this.#read();
    void this.#ask(way);
  }

  letGo() {
    this.#turn++;
    this.taken = this.next = this.point = this.look = null;
    if (this.maps.size) this.maps = new Map();
  }

  /** Has the maps of the pages in view, and of that on which what is taken stands. */
  async #read() {
    const turn = this.#turn;
    const wanted = [...new Set([...this.#view, ...(this.taken ? [this.taken.page] : [])])];
    await this.#pages.maps(wanted);
    if (turn !== this.#turn || !this.taken) return;
    const come = wanted.flatMap((n) => {
      const map = this.#pages.mapNow(n);
      return map ? [[n, map] as const] : [];
    });
    this.maps = new Map(come);
  }

  /** Asks how what is taken is set, where it is of a text. */
  async #ask(way: Way) {
    const { thing, word } = way;
    if (!thing || thing.kind === 'picture') return;
    const turn = this.#turn;
    const at = thing.cited ?? word?.from ?? 0;
    const { kind, style, place } = thing;
    const look = await this.#pages.setting({
      ...place,
      kind,
      style,
      at,
      ...(stepOf(way) === 'word' ? { letter: true } : {}),
    });
    if (turn === this.#turn) this.look = look;
  }

  /** The pages were made anew: what is taken is found again in them, or let go of. */
  async #renew(now: readonly PageOf[]) {
    const were = this.#were;
    this.#were = now;
    this.next = null;
    const before = this.taken;
    if (!before || were === now) return;
    const turn = ++this.#turn;
    const found = await this.#again(before, were, now);
    if (turn !== this.#turn) return;
    if (!found) return this.letGo();
    const point = this.point;
    this.take(found);
    if (point && point.page !== found.page) this.point = { ...point, page: found.page };
  }

  async #again(way: Way, were: readonly PageOf[], now: readonly PageOf[]): Promise<Way | null> {
    const on = async (n: number) => {
      const [map, size] = [await this.#pages.map(n), now[n - 1]];
      return map && size ? renewed(way, map, size) : null;
    };
    const { thing } = way;
    const element = thing?.place.element;
    if (element && this.#project.stampOf(element) !== this.#text) return null;
    const still = followed(were, now, way.page);
    if (way.over === 'element') {
      // Its pages may have moved: the one that was seen, or else its first.
      const page =
        now[still - 1]?.on === way.element ? still : now.findIndex((p) => p.on === way.element) + 1;
      return page ? { ...way, page } : null;
    }
    const here = await on(still);
    if (here || !thing) return here;
    // It has come to another page: to that of its line, or its first letter.
    const at = way.word?.from ?? way.line?.from ?? thing.cited ?? 0;
    const found = await this.#pages.find({ ...thing.place, at }, way.page - 1);
    return found && on(found.page);
  }
}
