/**
 * What is moved on the pages, whatever it is: one box or several that are taken together, the box of
 * the main text as any other, or an image, a table or a formula out of its text to a place of its own
 * (`placing.ts`). It is dragged by its inside, begun by a press on the page (`PagesView.svelte`), moved
 * by the arrow keys, or put in the middle of its page. What stands turned is moved as it stands.
 *
 * What is dragged takes hold of the edges and the middles of what is there, keeps its place across
 * where it is dragged up or down, and the other way, and with Shift goes straight (`sizing.ts`); with Alt it takes hold of nothing. It is
 * shown where it would come to stand, with the lines that it stands at (`Moved.svelte`), until the pages
 * have been made with it. A press that moves nothing is a click on the page, and Escape leaves all as it
 * was.
 *
 * One box alone can be dragged past its page to another, where it can be carried there (`across.ts`).
 * What is said of where one box stands holds at the place that is shown in its panel; of several it is
 * said of their pages alone. Each is one step of undo.
 */

import type { BoxSaid, MapBox, PageMap, PageOf } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import type { Adjusting } from '../adjusting.svelte';
import { sayOfBoxHere } from '../boxes/here';
import { carriedOf, drawBox, drawnOf, isHigh, roomOf, type Rect } from '../drawn-boxes';
import type { Pages } from '../pages.svelte';
import { aroundOf, bounds, edgesOn, linesAt, type Edges, type Paper } from '../snapping';
import type { Taking } from '../taking.svelte';
import { lengthTold } from '../told';
import { isPictureBox, same, stepOf, thereOn, type Way } from '../ways';
import { edgeBy, standsAt, type Across } from './across';
import { areaWithCaptions, placeableOf, placedSaid, type Placeable } from './placing';
import { dragged, placeOf, sidesOf } from './sizing';

/** How far the pointer is moved before it drags, in pixels: a hand that clicks is never quite still. */
export const STILL = 3;
/** How near an edge, in pixels, what is dragged takes hold of it. */
export const NEAR = 6;

/** Something that can be moved, where it stands. */
export interface Thing {
  way: Way;
  /** Its page as it was then: while the pages are made anew there is no other. */
  map: PageMap;
  size: PageOf;
  rect: Rect;
  /** So many degrees it is turned about its middle. */
  turn: number;
  box: MapBox;
  /** Of what stands in a text: what the box that it becomes names, and how it stood there. */
  placed?: { of: Placeable; own: Rect };
}

/** Where what is moved would come to stand, to be shown. */
export interface Shown {
  all: { page: number; rect: Rect; turn: number }[];
  /** The page that the lines are on, and what stands at them. */
  page: number;
  lines: Edges;
  /** Where it stands, said from the margins of its page, of one thing alone. */
  told: string;
}

/** Where a box stands on a page, said from its margins; nothing where its map is not there yet. */
export function placeTold(
  map: PageMap | undefined,
  page: { width: number; height: number } | undefined,
  to: Rect,
): string {
  if (!map || !page) return '';
  const sides = sidesOf(map, page, to);
  return t('pages-moving-place', {
    across: lengthTold(sides[map.left ? 'outer' : 'inner'], 'mm'),
    down: lengthTold(sides.top, 'mm'),
  });
}

/** Whether a box can be moved: not one of many beside their lines, whose lines say where they stand. */
export const canMove = (box: MapBox | undefined): box is MapBox => !!box && !box.byLine;

/** Things that are moved, those of each page by themselves. */
const onEach = (things: readonly Thing[]): Thing[][] =>
  [...new Set(things.map((one) => one.way.page))].map((page) =>
    things.filter((one) => one.way.page === page),
  );

const NONE: Edges = { xs: [], ys: [] };

const nameOf = ({ page, box }: Way) => `${page} ${box?.name} ${box?.nth}`;

export class Moving {
  readonly #project: Project;
  readonly #at: string;
  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #adjusting: Adjusting;
  readonly #across: Across;

  /** What is shown while something is dragged, and after until the pages have been made with it. */
  #now = $state.raw<(Shown & { made: readonly PageOf[] | null }) | null>(null);
  /** Whether something is being dragged. */
  dragging = $state(false);

  #held: {
    things: Thing[];
    /** Where it was pressed, among all that the pages stand on, and in the window. */
    from: { x: number; y: number };
    at: { x: number; y: number };
    /** It is taken as it is moved. */
    fresh: boolean;
    /** Of one box that can be carried to another page: where it is held, from its corner. */
    grab: { x: number; y: number } | null;
    straight: boolean;
    /** Alt is held: it takes hold of nothing. */
    free: boolean;
    to: Rect[];
    onto: number | null;
  } | null = null;
  #last = { x: 0, y: 0 };
  #scrolling = 0;
  #swallow = false;
  /** What is told of what was taken as it was moved has come. */
  #ready: Promise<unknown> = Promise.resolve();
  /** Where boxes were moved to by the keys, before the pages have been made with it. */
  #ahead: { rects: Map<string, Rect>; said: number } | null = null;

  constructor(
    project: Project,
    at: string,
    pages: Pages,
    taking: Taking,
    adjusting: Adjusting,
    across: Across,
  ) {
    this.#project = project;
    this.#at = at;
    this.#pages = pages;
    this.#taking = taking;
    this.#adjusting = adjusting;
    this.#across = across;
  }

  /** What is moved, where it would stand; nothing once the pages have it. */
  get shown(): Shown | null {
    const now = this.#now;
    return now && (this.dragging || now.made === this.#pages.pages) ? now : null;
  }

  // ---- what can be moved ----

  /** Something of a page that can be moved, by the way to it; nothing of what cannot, or whose page is not read yet. */
  thingOf(way: Way): Thing | null {
    // While its page is made anew, that which was seen of it last.
    const map = this.#pages.mapNow(way.page) ?? this.#taking.maps.get(way.page);
    const size = this.#pages.pages[way.page - 1];
    const there = map && size && thereOn(way, map, size)[0];
    if (!map || !there?.box) return null;
    const { box } = there;
    // The image of an image box stands where that does, and is moved with it.
    const isAll = isPictureBox(box) && way.thing?.kind === 'picture';
    if (stepOf(way) === 'box' || isAll) {
      const { x, y, width, height, turn = 0 } = box;
      const rect = { x, y, width, height };
      return canMove(box)
        ? { way: { page: way.page, box: way.box }, map, size, rect, turn, box }
        : null;
    }
    const of = there.area.turns?.length ? null : placeableOf(this.#project, way, there);
    if (!of || !there.thing) return null;
    const { x, y, width, height } = there.thing;
    const rect = areaWithCaptions(this.#project, box, there.thing);
    return { way, map, size, rect, turn: 0, box, placed: { of, own: { x, y, width, height } } };
  }

  /** The boxes that are taken and can be moved, that of an image too which is all that it has. */
  get boxes(): Thing[] {
    return this.#taking.all.flatMap((way) => {
      const thing = this.thingOf(way);
      return thing && !thing.placed ? [thing] : [];
    });
  }

  /** A page as what is dragged on it meets it. */
  paper = (page: number): Paper | undefined => this.#across.size(page);

  // ---- by the pointer ----

  /** A press on things that are moved where it is dragged; `fresh` where they are taken by that. Whether any can be. */
  press(event: PointerEvent, ways: readonly Way[], fresh = false): boolean {
    const things = ways.flatMap((way) => this.thingOf(way) ?? []);
    if (!things.length) return false;
    this.#end();
    this.#swallow = false;
    this.#last = { x: event.clientX, y: event.clientY };
    const from = this.#across.sheet(event.clientX, event.clientY);
    const to = things.map((one) => one.rect);
    const grab = this.#grabbed(things);
    // The box of an image that is taken is itself taken as it is dragged.
    const takes = fresh || !things.every((one) => ways.some((way) => same(way, one.way)));
    this.#held = {
      ...{
        things,
        from,
        at: this.#last,
        fresh: takes,
        grab,
        straight: false,
        free: false,
        to,
        onto: null,
      },
    };
    window.addEventListener('pointermove', this.#move, true);
    window.addEventListener('pointerup', this.#up, true);
    window.addEventListener('pointercancel', this.#cancel, true);
    window.addEventListener('keydown', this.#key, true);
    window.addEventListener('keyup', this.#key, true);
    return true;
  }

  /** Where one box that can be carried to another page is held, from its corner. */
  #grabbed([one, ...more]: readonly Thing[]): { x: number; y: number } | null {
    if (more.length || one.placed || !carriedOf(this.#project, this.#at, one.map, one.box))
      return null;
    const at = this.#across.at(this.#last.x, this.#last.y);
    return at?.page === one.way.page ? { x: at.x - one.rect.x, y: at.y - one.rect.y } : null;
  }

  #move = (event: PointerEvent) => {
    const held = this.#held;
    if (!held) return;
    this.#last = { x: event.clientX, y: event.clientY };
    held.straight = event.shiftKey;
    held.free = event.altKey;
    const [x, y] = [this.#last.x - held.at.x, this.#last.y - held.at.y];
    if (!this.dragging) {
      if (Math.hypot(x, y) < STILL) return;
      this.dragging = true;
      const ways = held.things.map((one) => one.way);
      if (held.fresh && ways.length > 1) this.#taking.takeAll(ways);
      else if (held.fresh) this.#ready = this.#taking.take(ways[0]);
      // Its page stays drawn while it is held, though the pages are scrolled far from it.
      this.#across.hold(ways[0].page);
    }
    event.preventDefault();
    this.#follow();
    this.#scroll();
  };

  /** What is held follows the pointer, where it is now. */
  #follow() {
    const held = this.#held;
    if (!held) return;
    const [first] = held.things;
    const { page } = first.way;
    const within = held.free ? 0 : NEAR / this.#across.scale();
    const onto = held.straight || !held.grab ? null : this.#across.at(this.#last.x, this.#last.y);
    if (onto && held.grab && onto.page !== page) {
      const [map, size] = [this.#across.map(onto.page), this.#across.size(onto.page)];
      const on = held.free ? undefined : map;
      const to = standsAt(onto, held.grab, first.rect, on, size, within, first.box.name);
      Object.assign(held, { to: [to], onto: onto.page });
      return this.#show([{ page: onto.page, rect: to, turn: first.turn }], onto.page, map);
    }
    const at = this.#across.sheet(this.#last.x, this.#last.y);
    const map = this.#pages.mapNow(page) ?? first.map;
    const size = this.#across.size(page) ?? first.size;
    // Several keep their places to each other: they are moved, and take hold of what is there, as one.
    const together = held.things.length > 1;
    const own = held.things.filter((one) => one.way.page === page);
    const whole = together ? bounds(own.map((one) => aroundOf(one.rect, one.turn))) : first.rect;
    const names = own.flatMap((one) => (one.placed ? [] : [one.box.name]));
    const to = dragged(whole, 'whole', [at.x - held.from.x, at.y - held.from.y], {
      edges: held.free ? NONE : edgesOn(map, size, ...names),
      within,
      turn: together ? 0 : first.turn,
      straight: held.straight,
      free: held.free,
    });
    held.to = held.things.map(({ rect }) => ({
      ...rect,
      x: rect.x + to.x - whole.x,
      y: rect.y + to.y - whole.y,
    }));
    held.onto = null;
    const all = held.things.map((one, i) => ({
      ...{ page: one.way.page, rect: held.to[i], turn: one.turn },
    }));
    this.#show(all, page, map, names);
  }

  #show(all: Shown['all'], page: number, map: PageMap | undefined, but: string[] = []) {
    const size = this.#across.size(page);
    const own = all.filter((one) => one.page === page);
    const around = bounds(own.map((one) => aroundOf(one.rect, one.turn)));
    const holds = map && size && !this.#held?.free;
    const lines = holds ? linesAt(around, edgesOn(map, size, ...but)) : NONE;
    const told = all.length > 1 ? '' : placeTold(map, size, all[0].rect);
    this.#now = { all, page, lines, told, made: null };
  }

  /** Near the top or the foot of the view, the pages are scrolled while the pointer stays there. */
  #scroll() {
    if (this.#scrolling || !this.#held?.grab) return;
    const step = () => {
      this.#scrolling = 0;
      const el = this.#across.scroller();
      if (!el || !this.dragging) return;
      const by = edgeBy(this.#last.y, el.getBoundingClientRect());
      if (!by) return;
      const was = el.scrollTop;
      el.scrollTop += by;
      if (el.scrollTop === was) return;
      this.#follow();
      this.#scrolling = requestAnimationFrame(step);
    };
    this.#scrolling = requestAnimationFrame(step);
  }

  #up = () => {
    const [held, moved] = [this.#held, this.dragging];
    if (moved) {
      // The click that the press and the letting go make is not one on the page.
      this.#swallow = true;
      setTimeout(() => (this.#swallow = false), 0);
    }
    this.#end();
    if (!held || !moved) return;
    const stays = held.things.every(
      ({ rect }, i) => rect.x === held.to[i].x && rect.y === held.to[i].y,
    );
    if (stays && held.onto === null) {
      this.#now = null;
      return;
    }
    this.#now = this.#now && { ...this.#now, made: this.#pages.pages };
    void this.#given(held);
  };

  #cancel = () => {
    this.#end();
    this.#now = null;
  };

  #key = (event: KeyboardEvent) => {
    // Alt holds at once, also where the pointer rests.
    if (event.key === 'Alt' && this.#held && this.dragging) {
      event.preventDefault();
      this.#held.free = event.type === 'keydown';
      return this.#follow();
    }
    if (event.key !== 'Escape' || event.type === 'keyup' || !this.dragging) return;
    event.preventDefault();
    event.stopPropagation();
    this.#swallow = true;
    this.#cancel();
  };

  #end() {
    if (this.dragging) this.#across.hold(null);
    this.#held = null;
    this.dragging = false;
    cancelAnimationFrame(this.#scrolling);
    this.#scrolling = 0;
    window.removeEventListener('pointermove', this.#move, true);
    window.removeEventListener('pointerup', this.#up, true);
    window.removeEventListener('pointercancel', this.#cancel, true);
    window.removeEventListener('keydown', this.#key, true);
    window.removeEventListener('keyup', this.#key, true);
  }

  /** The view is no longer shown. */
  destroy() {
    this.#end();
  }

  /** Whether a click is the end of a drag that moved something, and is none. */
  swallowed(): boolean {
    const was = this.#swallow;
    this.#swallow = false;
    return was;
  }

  /** What was dragged is let go of, and stands there from then on. */
  async #given({ things, to, onto }: { things: Thing[]; to: Rect[]; onto: number | null }) {
    await this.#ready;
    const said = this.#project.pagesChanged;
    const [first] = things;
    if (onto !== null) {
      const isTaken = same(this.#taking.taken, first.way);
      const name = isTaken ? await this.#adjusting.carryBox(onto, to[0]) : null;
      if (name) void this.#taking.take({ page: onto, box: { name, nth: 0 } });
    } else if (first.placed) this.#place(first, to[0]);
    else await this.stand(things.map((thing, i) => ({ thing, to: to[i] })));
    // Where nothing could be said, no other pages come that it would stand on.
    if (this.#project.pagesChanged === said) this.#now = null;
  }

  /** Something of a text is given a place of its own there, and the box that it then is, is taken. */
  #place({ way, map, size, rect, placed }: Thing, to: Rect) {
    if (!placed) return;
    const { of, own } = placed;
    // As wide as the thing itself, which what is said of it may not be.
    const there = { ...to, x: own.x + to.x - rect.x, width: own.width };
    const { look } = this.#adjusting.now?.told ?? {};
    const said = placedSaid(map, size, there, of, look?.away);
    let name: string | null = null;
    this.#adjusting.change(() => (name = drawBox(this.#project, this.#at, map, said, of.home)));
    if (name) void this.#taking.take({ page: way.page, box: { name, nth: 0 } });
  }

  // ---- where a box is said to stand ----

  /**
   * Says that boxes stand elsewhere, or are another size: of the one that is taken at the place that is shown, of
   * several of their pages alone. One step of undo; with `joins` one with what was done so just before it. What is said
   * `besides` is said of one box with that, as the shape that it is as large as.
   */
  async stand(all: readonly { thing: Thing; to: Rect }[], joins?: string, besides: BoxSaid = {}) {
    const [one, ...more] = all;
    const { taken } = this.#taking;
    const say = (change: () => void) =>
      joins ? this.#adjusting.joining(joins, change) : void change();
    if (!more.length && one && taken && same(one.thing.way, taken)) {
      const now = this.#adjusting.now;
      const said = this.#placeSaid(one.thing, one.to, now?.drawn?.said ?? now?.told?.look ?? {});
      say(() => this.#adjusting.sayOfBox({ ...said, ...besides }));
      return;
    }
    const looks = await Promise.all(all.map(({ thing }) => this.#lookOf(thing)));
    say(() =>
      this.#adjusting.change(() => {
        all.forEach(({ thing, to }, i) => {
          const said = this.#placeSaid(thing, to, looks[i]);
          sayOfBoxHere(this.#project, this.#at, thing.map, thing.box, said, this.#pages);
        });
      }),
    );
  }

  /** What is said of a box now, by which it is known from which sides its place is said. */
  async #lookOf({ way, box }: Thing): Promise<Readonly<Record<string, unknown>>> {
    const drawn = drawnOf(this.#project, box);
    if (drawn) return drawn.said;
    return (await this.#pages.all({ page: way.page, box: box.name }))?.look ?? {};
  }

  #placeSaid(
    { map, size, rect, turn, box }: Thing,
    to: Rect,
    said: Readonly<Record<string, unknown>>,
  ) {
    const room = (of: Rect) => roomOf(of, turn, isHigh(said));
    const on = { ...map, panel: box.panel };
    const place = placeOf(on, size, room(to), said, room(rect), box.carries === 'text');
    // An image that was placed is as high as it comes to at its width, until it is given another form.
    const isForm = Math.abs(to.height / rect.height - to.width / rect.width) < 0.005;
    if (box.carries === 'figure' && typeof said.height !== 'number' && isForm) delete place.height;
    return place;
  }

  // ---- by the keys, and to the middle ----

  /** Where the boxes that are taken stand, or will as soon as the pages have been made with what was said last. */
  #where(): Thing[] {
    const ahead = this.#ahead;
    const waits =
      ahead?.said === this.#project.pagesChanged &&
      (this.#pages.madeWith < ahead.said || this.#taking.seen !== this.#pages.pages);
    if (!waits) this.#ahead = null;
    return this.boxes.map((thing) => ({
      ...thing,
      rect: this.#ahead?.rects.get(nameOf(thing.way)) ?? thing.rect,
    }));
  }

  /** Moves the boxes that are taken, those of each page as far as is told: one time after another, however quickly it is asked for. */
  #by(move: (things: readonly Thing[]) => { x: number; y: number }, joins?: string) {
    this.#line = this.#line
      .then(async () => {
        // They may be made anew while the map is on its way.
        for (const { page } of this.#taking.all) await this.#pages.map(page);
        const things = this.#where();
        const all = onEach(things).flatMap((own) => {
          const by = move(own);
          return own.map((thing) => ({
            thing,
            to: { ...thing.rect, x: thing.rect.x + by.x, y: thing.rect.y + by.y },
          }));
        });
        if (all.every(({ thing, to }) => thing.rect.x === to.x && thing.rect.y === to.y)) return;
        await this.stand(all, joins);
        const rects = new Map(all.map(({ thing, to }) => [nameOf(thing.way), to]));
        this.#ahead = { rects, said: this.#project.pagesChanged };
      })
      .catch((error) => console.warn('a box was not moved', error));
  }
  #line: Promise<void> = Promise.resolve();

  /** Moves the boxes that are taken so far, in points. Pressed again and again it is one step of undo. */
  nudge(x: number, y: number) {
    this.#by(() => ({ x, y }), 'nudge');
  }

  /** Puts the boxes that are taken in the middle of their page, across or up and down: several of one page as one. */
  centre(along: 'x' | 'y') {
    this.#by((things) => this.#offCentre(things, along));
  }

  /** Whether they are not in the middle of it already. */
  canCentre(along: 'x' | 'y'): boolean {
    return onEach(this.boxes).some((own) => Math.abs(this.#offCentre(own, along)[along]) > 0.05);
  }

  /** How far some things of one page are from the middle of that. */
  #offCentre(own: readonly Thing[], along: 'x' | 'y'): { x: number; y: number } {
    const [{ size }] = own;
    const all = bounds(own.map((one) => aroundOf(one.rect, one.turn)));
    const long = along === 'x' ? 'width' : 'height';
    const by = (size[long] - all[long]) / 2 - all[along];
    return along === 'x' ? { x: by, y: 0 } : { x: 0, y: by };
  }
}
