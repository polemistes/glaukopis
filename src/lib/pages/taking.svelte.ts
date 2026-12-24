/**
 * What is taken of the pages in a view, and what a click would take. What can
 * be taken, and the way to it, is in `ways.ts`; here it is held while the
 * pages are shown, with the maps of those in view, on which it is marked out,
 * and with how it is set.
 *
 * What is taken stays taken while the pages are made anew, as long as the
 * text it came from is the same: so that an adjustment can be followed by
 * the next. Where the writer has changed that text, it is let go of.
 */

import { untrack } from 'svelte';
import type { AllTold, Leads, LookTold, PageMap, PageOf, Spot } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade } from '$lib/project/model/spots';
import { followed } from './laid';
import { followable } from './leading';
import type { Pages } from './pages.svelte';
import { cameFrom, facingAt, under } from './under';
import { heldBy, inwards, renewed, same, stepOf, wayAt, type Way } from './ways';

/** A point of a page, in points from its top left corner. */
export interface Point {
  page: number;
  x: number;
  y: number;
}

/** The place after the last letter of any text. */
const LAST = 2 ** 32 - 1;

export class Taking {
  taken = $state.raw<Way | null>(null);
  /** Rises with everything that is taken, and not where that is found again in pages made anew. */
  takes = $state(0);
  /** The last of those of which all is known: until it is `takes`, what is told is of what was taken before. */
  known = $state(0);
  /** What a click where the pointer is would take; nothing where that is taken already. */
  next = $state.raw<Way | null>(null);
  /** Where what is taken was clicked. */
  point = $state.raw<Point | null>(null);
  /** The maps of the pages in view, as far as they have come; only while something is taken. */
  maps = $state.raw<ReadonlyMap<number, PageMap>>(new Map());
  /** How what is taken is, the text or the word of it, a page or a box, and where the design says it; nothing before it has come. */
  look = $state.raw<LookTold | AllTold | null>(null);
  /** All that is said of the document itself, while everything is shown (`whole`). */
  document = $state.raw<AllTold | null>(null);
  /** The pages on which what is taken was read: where those that are shown are others, it is still to be read again. */
  seen = $state.raw<readonly PageOf[]>([]);

  readonly #pages: Pages;
  readonly #project: Project;
  #view: readonly number[] = [];
  /** The pages on which what is taken stands as it is held. */
  #were: readonly PageOf[] = [];
  /** What the text was that what is taken came from, by its stamp. */
  #text: string | null = null;
  /** Rises with everything taken: what was asked for before is then no longer waited for. */
  #turn = 0;
  /** What the document says is wanted too. */
  #whole = false;
  #asked = 0;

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

  /** Whether all that is said of the document is wanted, of which nothing is taken, or beside what is. */
  async whole(wanted: boolean) {
    this.#whole = wanted;
    const turn = ++this.#asked;
    const told = wanted ? await this.#pages.all({ document: true }) : null;
    if (turn === this.#asked) this.document = told;
  }

  /** The pages that are in view. */
  see(view: readonly number[]) {
    this.#view = view;
    if (this.taken) void this.#read(this.taken);
  }

  // ---- by the pointer ----

  /** The whole way to what is under a point, where the map of its page is there. */
  #at({ page, x, y }: Point): Way | null {
    const map = this.#pages.mapNow(page);
    const size = this.#pages.pages[page - 1];
    return map && size ? wayAt(map, size, x, y) : null;
  }

  /**
   * A point of a page, or where it is on the page that faces it where what is
   * there lies across both and is of that page (`facingAt`): what is said of
   * it is then said of the one thing, whichever page it was taken on.
   */
  async #own(point: Point): Promise<Point | null> {
    const map = this.#pages.mapNow(point.page) ?? (await this.#pages.map(point.page));
    if (!map) return null;
    const there = facingAt(map, point.x, point.y);
    if (!there) return point;
    const theirs = this.#pages.mapNow(there.page) ?? (await this.#pages.map(there.page));
    return theirs ? there : point;
  }

  /** The pointer is over a point of a page. */
  async over(over: Point) {
    const turn = this.#turn;
    const point = await this.#own(over);
    if (!point || turn !== this.#turn) return;
    const to = this.#at(point);
    const next = to && inwards(this.taken, to);
    if (same(next, this.next) && next?.page === this.next?.page) return;
    this.next = next && !same(next, this.taken) ? next : null;
  }

  /** The pointer is over no page. */
  out() {
    this.next = null;
  }

  /** A point of a page was clicked: what is there is taken, or what is a step further in. Over when it is known. */
  async press(pressed: Point) {
    const turn = ++this.#turn;
    const point = await this.#own(pressed);
    if (!point || turn !== this.#turn) return;
    const to = this.#at(point);
    if (!to) return;
    this.point = point;
    await this.take(inwards(this.taken, to));
  }

  /** The letters of the text that what is under a point came from; nothing where none are. */
  async letters(point: Point): Promise<{ spot: Spot; to: number } | null> {
    const { page, x, y } = (await this.#own(point)) ?? point;
    const map = await this.#pages.map(page);
    return map && cameFrom(under(map, x, y));
  }

  /** Where the words under a point lead when they are followed. */
  async leads(point: Point): Promise<Leads | null> {
    const { page, x, y } = (await this.#own(point)) ?? point;
    const map = await this.#pages.map(page);
    const way = map && under(map, x, y);
    const from = cameFrom(way);
    if (!from || !way?.word || !way.thing) return null;
    const { kind, style } = way.thing;
    const { spot, to } = from;
    const told = await this.#pages.setting({ ...spot, kind, style, letter: true, to });
    return followable(told?.leads);
  }

  // ---- what is taken ----

  /** Takes something: over when all that is told of it has come. */
  take(way: Way): Promise<void> {
    const turn = ++this.#turn;
    const pages = this.#pages.pages;
    this.next = null;
    if (!heldBy(way) || !same(way, this.taken)) this.look = null;
    const takes = ++this.takes;
    this.#hold(way, pages);
    const [maps, told] = [this.#read(way), this.#told(way)];
    void told.then((look) => {
      if (turn === this.#turn) this.look = look;
    });
    return Promise.all([maps, told]).then(() => {
      if (turn !== this.#turn) return;
      this.seen = pages;
      this.known = takes;
    });
  }

  #hold(way: Way, pages: readonly PageOf[]) {
    const element = heldBy(way)?.place.element;
    this.#text = element ? this.#project.stampOf(element) : null;
    this.#were = pages;
    this.taken = way;
  }

  letGo() {
    this.#turn++;
    this.taken = this.next = this.point = this.look = null;
    if (this.maps.size) this.maps = new Map();
  }

  /** The maps of the pages in view, and of that on which something stands, as far as they can be had. */
  async #mapsFor(way: Way): Promise<ReadonlyMap<number, PageMap>> {
    const wanted = [...new Set([...this.#view, way.page])];
    await this.#pages.maps(wanted);
    return new Map(
      wanted.flatMap((n) => {
        const map = this.#pages.mapNow(n);
        return map ? [[n, map] as const] : [];
      }),
    );
  }

  async #read(way: Way) {
    const turn = this.#turn;
    const maps = await this.#mapsFor(way);
    if (turn === this.#turn) this.maps = maps;
  }

  /** How what is taken is, with the words of a line or of a space, in which something is asked for; of an element how its name is. */
  async #told(way: Way): Promise<LookTold | AllTold | null> {
    const { line, word, space, page, box } = way;
    if (way.over === 'document') return this.#pages.all({ document: true });
    if (way.over === 'kind' && way.kind) return this.#pages.all({ style: way.kind.id });
    if (way.over === 'level' && way.level)
      return this.#pages.all({ level: way.level.id, look: way.level.look });
    // An element is asked about by its name, though that is not printed.
    if (way.over === 'element' && way.element)
      return this.#pages.setting({
        element: way.element,
        steps: ['name'],
        at: 0,
        kind: 'text',
        style: '',
      });
    const held = heldBy(way);
    if (!held) return this.#pages.all({ page, ...(box ? { box: box.name } : {}) });
    const { kind, style, place, cited } = held;
    const letters = word ?? space ?? line;
    const cell = stepOf(way) === 'cell' ? { cell: way.cell } : {};
    const of = { ...place, kind, style, ...cell };
    const told = await this.#pages.setting({
      ...of,
      at: cited ?? letters?.from ?? 0,
      ...(word ? { letter: true } : {}),
      ...(letters && cited === undefined ? { to: letters.to } : {}),
    });
    if (!told || letters || !isMade(place.steps)) return told;
    // All of what the program made leads where a letter of it does, which is told of letters alone.
    const leading = await this.#pages.setting({ ...of, at: 0, to: LAST, letter: true });
    return { ...told, leads: leading?.leads };
  }

  /**
   * The pages were made anew: what is taken is found again in them, or let
   * go of. All that is known of it is had before any of it is shown, so that
   * the panel does not go and come again at every step of an adjustment.
   */
  async #renew(now: readonly PageOf[]) {
    const were = this.#were;
    this.next = null;
    const before = this.taken;
    if (this.#whole) void this.whole(true);
    if (!before || were === now) return;
    const turn = ++this.#turn;
    const found = await this.#again(before, were, now);
    if (turn !== this.#turn) return;
    if (!found) return this.letGo();
    const [maps, look] = await Promise.all([this.#mapsFor(found), this.#told(found)]);
    if (turn !== this.#turn) return;
    const point = this.point;
    this.#hold(found, now);
    this.maps = maps;
    this.look = look;
    this.seen = now;
    this.known = this.takes;
    if (point && point.page !== found.page) this.point = { ...point, page: found.page };
  }

  async #again(way: Way, were: readonly PageOf[], now: readonly PageOf[]): Promise<Way | null> {
    const on = async (n: number) => {
      const [map, size] = [await this.#pages.map(n), now[n - 1]];
      return map && size ? renewed(way, map, size) : null;
    };
    const held = heldBy(way);
    const element = held?.place.element;
    if (element && this.#project.stampOf(element) !== this.#text) return null;
    const still = followed(were, now, way.page);
    // A kind and a level are in no place, and stay taken while the pages are made anew.
    if (way.over === 'kind' || way.over === 'level')
      return { ...way, page: Math.min(still, now.length) || 1 };
    if (way.over === 'element') {
      // Its pages may have moved: the one that was seen, or else its first.
      const page =
        now[still - 1]?.on === way.element ? still : now.findIndex((p) => p.on === way.element) + 1;
      return page ? { ...way, page } : null;
    }
    const here = await on(still);
    if (here || !held) return here;
    // It has come to another page: to that of its line, or its first letter; a cell to that of what is in it.
    const at = way.word?.from ?? way.line?.from ?? held.cited ?? 0;
    const { element: of, steps } = held.place;
    const into = way.cell && !way.thing ? [{ cell: way.cell }, { block: 0 }] : [];
    const spot = { element: of, steps: [...steps, ...into], at };
    const found = await this.#pages.find(spot, way.page - 1);
    return found && on(found.page);
  }
}
