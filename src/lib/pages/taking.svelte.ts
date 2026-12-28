/**
 * What is taken of the pages in a view, and what a click would take. What can
 * be taken, and the way to it, is in `ways.ts`; here it is held while the
 * pages are shown, with the maps of those in view, on which it is marked out,
 * and with how it is set. It is one thing (`taken`), or several boxes together
 * (`several`), of each of which the same is told (`looks`).
 *
 * What is taken stays taken while the pages are made anew, as long as the
 * text it came from is the same: so that an adjustment can be followed by
 * the next. Where the writer has changed that text, it is let go of.
 */

import { untrack } from 'svelte';
import type { AllTold, Leads, LookTold, PageMap, PageOf, Spot, TextPlace } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade } from '$lib/project/model/spots';
import { followed } from './laid';
import { followable } from './leading';
import type { Pages } from './pages.svelte';
import { cameFrom, facingAt, under } from './under';
import {
  heldBy,
  inwards,
  isLead,
  isPictureBox,
  isText,
  outOfSign,
  madeAnew,
  renewed,
  same,
  stepOf,
  thereOn,
  waysAt,
  wayToThing,
  type Area,
  type Way,
} from './ways';

/** A point of a page, in points from its top left corner. */
export interface Point {
  page: number;
  x: number;
  y: number;
  /** So near the edge of a box, in points, it is that edge which is pointed at; none where it is not given. */
  near?: number;
}

/** What keeps what is taken to where the writer is, who writes on the pages: a text that changes all the time. */
export interface Follows {
  /** Where the cursor is, in the text as the pages have it. */
  readonly head: Spot | null;
  /** The way to where the writer is now, in the pages as they are; nothing where that is on none. */
  now(): Promise<Way | null>;
  /** The paragraphs that what is marked goes over, where they are more than one. */
  over(): readonly TextPlace[];
}

/** So long the writing rests, in milliseconds, before all that is told of what is written in is asked for again. */
const RESTS = 250;

/** The place after the last letter of any text. */
export const LAST = 2 ** 32 - 1;

export class Taking {
  taken = $state.raw<Way | null>(null);
  /** Who writes in what is taken, where somebody does. */
  follows = $state.raw<Follows | null>(null);
  /** Whether a click where the pointer is would put the cursor there, or it is there already. */
  inText = $state(false);
  /** The boxes that are taken together, where they are more than one: `taken` is then nothing. */
  several = $state.raw<readonly Way[]>([]);
  /** How each of them is, in their order; none before all of it has come. */
  looks = $state.raw<readonly (LookTold | AllTold | null)[]>([]);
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
  /** What the box that is taken is to be called on the pages that come. */
  #becomes: string | null = null;
  /** Rises with everything taken: what was asked for before is then no longer waited for. */
  #turn = 0;
  /** What the document says is wanted too. */
  #whole = false;
  #asked = 0;
  #resting: ReturnType<typeof setTimeout> | undefined;
  /** What was said of the pages that were read last, as `Pages.madeWith` counts it. */
  #said = 0;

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
    $effect(() => () => {
      this.#turn++;
      clearTimeout(this.#resting);
    });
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
    if (this.all.length) void this.#read(this.all);
  }

  /** All that is taken: one thing, or several boxes. */
  get all(): readonly Way[] {
    return this.taken ? [this.taken] : this.several;
  }

  // ---- by the pointer ----

  /**
   * All that lies at a point, from front to back, each with the whole way to it; nothing where the
   * map of its page is not there. From within the box that is taken, or that what is taken stands
   * in, a point is of what is in that up to its edge.
   */
  #at({ page, x, y, near = 0 }: Point): Way[] {
    const map = this.#pages.mapNow(page);
    const { taken } = this;
    const but = taken?.page === page ? taken.box?.name : undefined;
    return map ? waysAt(map, x, y, { by: near, but }) : [];
  }

  /** The same, once the maps have come, and of the page that what is there is of. */
  async at(point: Point): Promise<Way[]> {
    const own = await this.#own(point);
    return own ? this.#at(own) : [];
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
    return theirs ? { ...point, ...there } : point;
  }

  /** The same where the maps are there already, for a press that is not to be waited for. */
  #ownNow(point: Point): Point {
    const map = this.#pages.mapNow(point.page);
    const there = map && facingAt(map, point.x, point.y);
    return there && this.#pages.mapNow(there.page) ? { ...point, ...there } : point;
  }

  /** What a click at a point would take, where its map is there. */
  wouldTake(point: Point): Way | null {
    const [to] = this.#at(this.#ownNow(point));
    return to ? inwards(this.taken, this.#into(to)) : null;
  }

  /**
   * The way to what is at a point, as far in as a click goes there: to a small sign of the text that is taken, or that
   * the cursor is in, and of any other to the text. The first words of a paragraph are written in as the rest of it is,
   * and are such a sign only where the cursor is in them already.
   */
  #into(to: Way): Way {
    if (!to.sign || stepOf(inwards(this.taken, to)) !== 'sign') return outOfSign(to);
    if (!isLead(to.sign)) return to;
    const { from, to: end } = to.sign;
    const head = this.follows?.head;
    return head && from <= head.at && head.at <= end ? to : outOfSign(to);
  }

  /** The image that is in front at a point, where it stands in a text and is not all that its box has. */
  imageAt(point: Point): Way | null {
    const { page, x, y } = this.#ownNow(point);
    const map = this.#pages.mapNow(page);
    const lies = map && under(map, x, y);
    if (!lies || lies.thing?.kind !== 'picture' || isPictureBox(lies.box)) return null;
    return waysAt(map, x, y)[0] ?? null;
  }

  /** The pointer is over a point of a page. */
  async over(over: Point) {
    const turn = this.#turn;
    const point = await this.#own(over);
    if (!point || turn !== this.#turn) return;
    const [there] = this.#at(point);
    const to = there && this.#into(there);
    const goes = to ? inwards(this.taken, to) : null;
    // Into a text one goes with the cursor, which says so itself.
    this.inText = isText(goes) || (!!to && this.goesOn(to));
    const next = this.inText ? null : goes;
    if (same(next, this.next) && next?.page === this.next?.page) return;
    this.next = this.all.some((one) => same(one, next)) ? null : next;
  }

  /**
   * Whether the cursor, which is in a text, goes to what is at a point: to another text of the same box, on any
   * page and in any cell, or, beside the texts there, to the nearest of them.
   */
  goesOn = (to: Way): boolean =>
    !!this.follows &&
    !!to.box &&
    to.box.name === this.taken?.box?.name &&
    (isText(to) || stepOf(to) === 'box');

  /** The pointer is over no page. */
  out() {
    this.next = null;
    this.inText = false;
  }

  /**
   * A point of a page was clicked: what is in front there is taken, or what is a step further in. Over
   * when it is known. Where that is a text to write in, or the cursor goes on to it from another, nothing
   * is taken by it: it gives the way to it, with the point on the page that it is of. Without `signs` that is the
   * text also where a small sign of it is, as of a click that marks a word.
   */
  async press(pressed: Point, signs = true): Promise<{ way: Way; point: Point } | null> {
    const turn = ++this.#turn;
    const point = await this.#own(pressed);
    if (!point || turn !== this.#turn) return null;
    const [there] = this.#at(point);
    if (!there) return null;
    const to = signs ? this.#into(there) : outOfSign(there);
    this.point = point;
    if (this.goesOn(to)) return { way: to, point };
    const way = inwards(this.taken, to);
    if (isText(way)) return { way, point };
    await this.take(way);
    return null;
  }

  /**
   * A point of a page was clicked with Shift: the box in front there is taken together with those
   * that are, or is let go of among them. Where no box is, all is as it was.
   */
  async pressMore(pressed: Point) {
    const turn = this.#turn;
    const [to] = await this.at(pressed);
    if (!to?.box || turn !== this.#turn) return;
    const { page, box } = to;
    const one: Way = { page, box };
    const boxes = this.all.filter((way) => stepOf(way) === 'box');
    const others = boxes.filter((way) => !same(way, one));
    this.takeAll(others.length < boxes.length ? others : [...boxes, one]);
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

  /** Takes something: over when all that is told of it has come. `follows` is who writes in it. */
  take(way: Way, follows: Follows | null = null): Promise<void> {
    const turn = ++this.#turn;
    this.follows = follows;
    const pages = this.#pages.pages;
    this.next = this.#becomes = null;
    this.#letAllGo();
    if (!heldBy(way) || !same(way, this.taken)) this.look = null;
    const takes = ++this.takes;
    this.#hold(way, pages);
    const [maps, told] = [this.#read([way]), this.#told(way)];
    void told.then((look) => {
      if (turn === this.#turn) this.look = look;
    });
    return Promise.all([maps, told]).then(() => {
      if (turn !== this.#turn) return;
      this.seen = pages;
      this.known = takes;
    });
  }

  /** Takes some boxes together; one of them alone as any other, and none by letting go of what is taken. */
  takeAll(boxes: readonly Way[]) {
    if (boxes.length > 1) {
      this.letGo();
      const [turn, takes] = [this.#turn, ++this.takes];
      this.#were = this.seen = this.#pages.pages;
      this.several = boxes;
      void Promise.all([this.#read(boxes), this.#looksOf(boxes)]).then(([, looks]) => {
        if (turn !== this.#turn) return;
        this.looks = looks;
        this.known = takes;
      });
    } else if (boxes.length) void this.take(boxes[0]);
    else this.letGo();
  }

  readonly #looksOf = (ways: readonly Way[]) => Promise.all(ways.map((way) => this.#told(way)));
  #letAllGo() {
    if (!this.several.length) return;
    this.several = [];
    this.looks = [];
  }

  /** Takes boxes by their names, once the pages have been made with them: on a page, or one near it. */
  async takeNamed(names: readonly string[], page: number) {
    const turn = this.#turn;
    const count = this.#pages.pages.length;
    const near = [page, page + 1, page - 1, page + 2].filter((n) => n >= 1 && n <= count);
    await this.#pages.maps(near);
    if (turn !== this.#turn) return;
    const ways = names.flatMap((name) => {
      const on = near.find((n) => this.#pages.mapNow(n)?.boxes.some((box) => box.name === name));
      return on ? [{ page: on, box: { name, nth: 0 } }] : [];
    });
    if (ways.length) this.takeAll(ways);
  }

  /** Takes an image, a table or an equation of a text by its id, once the pages have it, the nearest to a page, unless something else was taken meanwhile. Gives where it stands. */
  async takeThing(id: string, page: number): Promise<{ page: number; area: Area } | null> {
    const { takes } = this;
    const place = this.#project.whereIsThing(id);
    const found = place && (await this.#pages.find({ ...place, at: 0 }, page));
    const map = found && (await this.#pages.map(found.page));
    const way = map && wayToThing(map, place);
    const size = found && this.#pages.pages[found.page - 1];
    if (!way || !size || takes !== this.takes) return null;
    void this.take(way);
    const [there] = thereOn(way, map, size);
    return there ? { page: found.page, area: there.area } : null;
  }

  #hold(way: Way, pages: readonly PageOf[]) {
    const element = heldBy(way)?.place.element;
    this.#text = element ? this.#project.stampOf(element) : null;
    this.#were = pages;
    this.taken = way;
  }

  /** What was done to what is taken has put it at another place in its text, or changed the text beside it: it stays taken. */
  standsAt(steps: Spot['steps']) {
    const way = this.taken;
    const held = way && heldBy(way);
    if (!way || !held?.place.element) return;
    const now = { ...held, place: { ...held.place, steps } };
    this.taken = way.thing ? { ...way, thing: now } : { ...way, table: now };
    this.#text = this.#project.stampOf(held.place.element);
  }

  /** The box that is taken comes to be another, by its name: once the pages are made with that, it is taken. */
  becomes(name: string) {
    this.#becomes = name;
  }

  letGo() {
    this.#turn++;
    this.#becomes = null;
    this.taken = this.next = this.point = this.look = this.follows = null;
    this.#letAllGo();
    if (this.maps.size) this.maps = new Map();
  }

  /** The maps of the pages in view, and of those on which something stands, as far as they can be had. */
  async #mapsFor(ways: readonly Way[]): Promise<ReadonlyMap<number, PageMap>> {
    const wanted = [...new Set([...this.#view, ...ways.map((way) => way.page)])];
    await this.#pages.maps(wanted);
    return new Map(
      wanted.flatMap((n) => {
        const map = this.#pages.mapNow(n);
        return map ? [[n, map] as const] : [];
      }),
    );
  }

  async #read(ways: readonly Way[]) {
    const turn = this.#turn;
    const maps = await this.#mapsFor(ways);
    if (turn === this.#turn) this.maps = maps;
  }

  /** How what is taken is, with the words of a line, of a space or of a paragraph, in which something is asked for; of an element how its name is. */
  async #told(way: Way): Promise<LookTold | AllTold | null> {
    const { line, word, space, sign, page, box } = way;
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
    const isParagraph = (kind === 'text' || kind === 'note') && !isMade(place.steps);
    const letters = word ?? space ?? line ?? (isParagraph ? { from: 0, to: LAST } : undefined);
    const cell = stepOf(way) === 'cell' ? { cell: way.cell } : {};
    const of = { ...place, kind, style, ...cell };
    if (sign) return this.#pages.setting({ ...of, style: sign.style, at: cited ?? sign.from });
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
    // What is written changes the pages at every letter: what is told of them waits then. What was said in the panel does not.
    const waits = !!this.follows && this.#pages.madeWith === this.#said;
    this.#said = this.#pages.madeWith;
    if (this.#whole && !waits) void this.whole(true);
    if (were === now) return;
    if (this.several.length) return this.#renewAll(were, now);
    if (!before) return;
    const turn = ++this.#turn;
    if (waits) {
      clearTimeout(this.#resting);
      await new Promise((rested) => (this.#resting = setTimeout(rested, RESTS)));
      if (turn !== this.#turn) return;
      if (this.#whole) void this.whole(true);
    }
    const name = this.#becomes;
    this.#becomes = null;
    const other = name && before.box ? { page: before.page, box: { name, nth: 0 } } : null;
    const found =
      (other && (await this.#again(other, were, now))) ?? (await this.#again(before, were, now));
    if (turn !== this.#turn) return;
    if (!found) {
      // What is just written may be on no page yet, and the writer is in it all the same.
      if (this.follows) return;
      return this.letGo();
    }
    const [maps, look] = await Promise.all([this.#mapsFor([found]), this.#told(found)]);
    if (turn !== this.#turn) return;
    const point = this.point;
    this.#hold(found, now);
    this.maps = maps;
    this.look = look;
    this.seen = now;
    this.known = this.takes;
    if (point && point.page !== found.page) this.point = { ...point, page: found.page };
  }

  /** The same of several boxes: those that are there still stay taken. */
  async #renewAll(were: readonly PageOf[], now: readonly PageOf[]) {
    const turn = ++this.#turn;
    const again = await Promise.all(this.several.map((way) => this.#again(way, were, now)));
    const found = again.filter((way) => way !== null);
    const [maps, looks] = await Promise.all([this.#mapsFor(found), this.#looksOf(found)]);
    if (turn !== this.#turn) return;
    if (found.length < 2) return this.takeAll(found);
    this.several = found;
    this.looks = looks;
    this.maps = maps;
    this.#were = this.seen = now;
    this.known = this.takes;
  }

  async #again(way: Way, were: readonly PageOf[], now: readonly PageOf[]): Promise<Way | null> {
    if (this.follows) return this.follows.now();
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
    const at = way.word?.from ?? way.line?.from ?? held.cited ?? way.sign?.from ?? 0;
    const { element: of, steps } = held.place;
    const into = way.cell && !way.thing ? [{ cell: way.cell }, { block: 0 }] : [];
    const spot = { element: of, steps: [...steps, ...into], at };
    const found = await this.#pages.find(spot, way.page - 1);
    const there = found && (await on(found.page));
    if (there) return there;
    const map = await this.#pages.map(found?.page ?? still);
    return map && madeAnew(way, map);
  }
}
