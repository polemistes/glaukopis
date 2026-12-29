/**
 * The numbers along a text, worked with on the pages of a view as they are in the text: pressed to have another typed, dragged to
 * another line, and asked for their menu (`$lib/numberings/` does all of it); and the next number of *Place numbers* put at a
 * letter that is pressed. One that is not printed is there too, and is shown while it is pointed at (`Numbers.svelte`).
 *
 * A number is asked for before anything else is at a press and as the pointer moves, by the map of the one page that it is on
 * (`numberAt` in `on-page.ts`), and what is taken of the pages is left as it is by it.
 */

import { untrack } from 'svelte';
import type { MapNumber, PageMap, Spot } from '$lib/api/pages';
import { numbersSelected } from '$lib/editor/numbered';
import { numbersOfTexts, onBeforeText } from '$lib/numberings/counted.svelte';
import { dragNumber, numberDrag, type Landing } from '$lib/numberings/dragging.svelte';
import { typeNumber } from '$lib/numberings/field.svelte';
import { numberMenu } from '$lib/numberings/menu';
import { dropNumber, mayDrop } from '$lib/numberings/moving';
import {
  isFixed,
  isSameNumber,
  laneOf,
  noNumber,
  numberingOf,
  numbersMeant,
  spotOf,
  type NumberIn,
} from '$lib/numberings/numbers';
import { putting } from '$lib/numberings/putting.svelte';
import { wordsOf } from '$lib/numberings/standing';
import { kindsOn } from '$lib/project/model/document-kinds';
import {
  compareSpots,
  countsFor,
  standingIn,
  paragraphsOf,
  positionOf,
} from '$lib/project/model/numberings';
import { keyOf } from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay } from '$lib/project/model/spots';
import { panes } from '$lib/sides/panes.svelte';
import type { RectLike } from '$lib/ui/floating';
import { openContextMenu } from '$lib/ui/menu.svelte';
import type { Rect } from '../drawn-boxes';
import { edgeBy } from '../moving/across';
import type { Pages } from '../pages.svelte';
import type { Point } from '../taking.svelte';
import { under } from '../under';
import type { Writing } from '../writing/writing.svelte';
import {
  asNumber,
  atWord,
  isOfThePages,
  landingOn,
  letterOn,
  lineOf,
  numberAt,
  numbersOn,
  sameOn,
  seen,
  wordAt,
  type NumberOn,
} from './on-page';

/** What the view tells of itself. */
export interface Seen {
  /** Where a point of a page is in the window: another as the pages are scrolled or made larger. */
  inWindow(page: number, x: number, y: number): { x: number; y: number };
  /** The point of a page at a point of the window, or the nearest; nothing where there are no pages. */
  pointAt(clientX: number, clientY: number): Point | null;
  /** So many pixels a point is shown as. */
  scale(): number;
  scroller(): HTMLElement | undefined;
  /** The pages that are drawn. */
  near(): readonly number[];
  /** Whether a press is for something else now, as a word that one is tied to. */
  isBusy(): boolean;
}

/** A number and the page that it is on. */
interface There {
  page: number;
  on: NumberOn;
  number: NumberIn;
}

/** What a number would land on: a line of its numbering; of one that stands at a place, the letter there. */
interface On extends Landing {
  to: NumberIn;
  point: Point;
}

/** What is drawn over a page and has presses of its own. */
const OVER = '[data-edge], button, input';

export class NumbersOnPages {
  /** The number that is pointed at, or the room of one that is not printed. */
  pointed = $state.raw<{ page: number; on: NumberOn } | null>(null);
  /** The pages in view as they were read last, where what was changed by hand is shown on them: until those that were made anew have come. */
  maps = $state.raw<ReadonlyMap<number, PageMap>>(new Map());

  readonly #pages: Pages;
  readonly #writing: Pick<Writing, 'paragraphs' | 'stand' | 'head' | 'litOn' | 'mark'>;
  readonly #project: Project;
  readonly #at: string;
  readonly #seen: Seen;

  constructor(
    pages: Pages,
    writing: Pick<Writing, 'paragraphs' | 'stand' | 'head' | 'litOn' | 'mark'>,
    project: Project,
    at: string,
    seen: Seen,
  ) {
    this.#pages = pages;
    this.#writing = writing;
    this.#project = project;
    this.#at = at;
    this.#seen = seen;
  }

  /** Follows the pages while the view is shown: called as a component is made. */
  follow() {
    $effect(() => {
      // Made anew, they have it elsewhere.
      void this.#pages.pages;
      this.pointed = null;
    });
    $effect(() => {
      const pages = this.#pages;
      const made = pages.pages;
      const near = [...this.#seen.near()];
      if (!this.showsChanged) {
        if (untrack(() => this.maps.size)) this.maps = new Map();
        return;
      }
      let isNow = true;
      void untrack(() => pages.maps(near)).then(() => {
        if (!isNow || made !== pages.pages) return;
        this.maps = new Map(
          near.flatMap((n) => {
            const map = pages.mapNow(n);
            return map ? [[n, map] as const] : [];
          }),
        );
      });
      return () => (isNow = false);
    });
  }

  /** Whether it is shown what was changed by hand: with the signs of formatting, where the document has a numbering at all. */
  get showsChanged(): boolean {
    return panes.marks && numbersOfTexts(this.#project, this.#at).numberings.length > 0;
  }

  // ---- by the pointer ----

  /** The number at a point of a page that the pointer can do something with; a press with a key held is for what lies there. */
  #under(event: MouseEvent, point: Point): There | null {
    const on = this.#on(event, point);
    const number = on && this.#asNumber(on);
    return number ? { page: point.page, on, number } : null;
  }

  /** The same as the map has it. */
  #on(event: MouseEvent, { page, x, y, near }: Point): NumberOn | null {
    if (event.shiftKey || event.ctrlKey || event.metaKey || this.#seen.isBusy()) return null;
    if ((event.target as Element | null)?.closest?.(OVER)) return null;
    const map = this.#pages.mapNow(page);
    return map ? numberAt(map, [x, y], near) : null;
  }

  /** What a number of the map is to the text; nothing while that is another than the pages have, since it may stand elsewhere there. */
  #asNumber(on: NumberOn): NumberIn | null {
    const { element } = on.thing.place;
    const isThere = !!element && this.#pages.isAsMade(element);
    return isThere ? asNumber(this.#project, this.#at, on) : null;
  }

  /** The pointer is over a point of a page: whether a number is there, which is then what a press is for. */
  over(event: PointerEvent, point: Point): boolean {
    const there = this.#under(event, point);
    const on = there && !isFixed(there.number.number) ? there.on : null;
    if (on !== (this.pointed?.on ?? null)) this.pointed = on && { page: point.page, on };
    return !!on;
  }

  /** The pointer is over no number. */
  out() {
    if (this.pointed) this.pointed = null;
  }

  /** Whether one is dragged. */
  get dragging(): boolean {
    return !!numberDrag.now;
  }

  /**
   * A press, which drags a number where the pointer is moved: whether there was one. From the room of one that is not
   * printed a press draws round boxes, as from the rest of the margin.
   */
  press(event: PointerEvent, point: Point): boolean {
    const there = this.#under(event, point);
    if (!there || there.on.one.printed === null || isFixed(there.number.number)) return false;
    const from = there.number;
    const isPlace = this.#numbersOf(from) === 'places';
    const look = dragNumber<On>(event, {
      label: wordsOf(from.number),
      over: (x, y) => this.#landing(x, y, there, isPlace, () => look()),
      drop: (on) => void this.#drop(there, on, isPlace),
      scrolls: (_, y) => {
        const el = this.#seen.scroller();
        const was = el?.scrollTop;
        if (el) el.scrollTop += edgeBy(y, el.getBoundingClientRect());
        return !!el && el.scrollTop !== was;
      },
    });
    return true;
  }

  /** A click: the field in which another number is typed is opened over the one there. Whether there was one. */
  click(event: MouseEvent, point: Point): boolean {
    const there = this.#under(event, point);
    if (!there) return this.#clickLater(event, point);
    if (isFixed(there.number.number)) return false;
    const { number } = there;
    this.out();
    // While numbers are placed, one of those is typed for anew.
    const isPlaced =
      putting.isOn(this.#project) &&
      this.#keyOf(number) === keyOf(putting.on!) &&
      putting.press(spotOf(number));
    if (!isPlaced)
      typeNumber({
        ...{ project: this.#project, at: this.#at },
        ...number,
        rect: this.#following(there),
      });
    return true;
  }

  /** A number whose text was changed since the pages were made, as by the one typed before it, is pressed once they are made anew. */
  #clickLater(event: MouseEvent, point: Point): boolean {
    const { element, steps = [] } = this.#on(event, point)?.thing.place ?? {};
    if (!element || isFixed({ spot: { steps, at: 0 } }) || this.#pages.isAsMade(element))
      return false;
    void this.#pages
      .refresh()
      .then(() => this.#pages.map(point.page))
      .then(() => this.#under(event, point) && this.click(event, point));
    return true;
  }

  /** The other button: the menu of the number, or of all that are selected, where it is among them. Whether there was one. */
  menu(event: MouseEvent, point: Point): boolean {
    const there = this.#under(event, point);
    if (!there) return false;
    const { number } = there;
    const alike = this.selected().filter((one) => one.number.n === number.number.n);
    const numbers = alike.some((one) => isSameNumber(one, number)) ? alike : [number];
    const items = numberMenu({ project: this.#project, at: this.#at, numbers });
    if (!items.length) return false;
    openContextMenu(event, items);
    return true;
  }

  // ---- where they are seen ----

  /** A part of a page in the window. */
  #inWindow(page: number, { x, y, width, height }: Rect): RectLike {
    const { x: left, y: top } = this.#seen.inWindow(page, x, y);
    const scale = this.#seen.scale();
    const [wide, high] = [width * scale, height * scale];
    return { left, top, width: wide, height: high, right: left + wide, bottom: top + high };
  }

  /** Where a number is seen in the window, asked for as often as that is another: also as the pages are made anew. Nothing where it is out of view. */
  #following({ page, on }: There): () => RectLike | null {
    let last = on;
    return () => {
      void this.#pages.mapped;
      const map = this.#pages.mapNow(page);
      last = (map && sameOn(map, last)) ?? last;
      const rect = this.#inWindow(page, seen(last, last.one));
      const view = this.#seen.scroller()?.getBoundingClientRect();
      const isIn =
        !view ||
        (rect.bottom >= view.top &&
          rect.top <= view.bottom &&
          rect.right >= view.left &&
          rect.left <= view.right);
      return isIn ? rect : null;
    };
  }

  // ---- dragged ----

  #numbersOf = ({ number }: NumberIn) =>
    numberingOf(this.#project, this.#at, number)?.of.numbers ?? null;
  #keyOf(number: NumberIn): string | null {
    const reached = numberingOf(this.#project, this.#at, number.number);
    return reached ? keyOf(reached) : null;
  }

  /** What a number would land on at a point of the window. `look` has it asked again, once a page is read that is not yet. */
  #landing(
    x: number,
    y: number,
    { on: { one }, number: from }: There,
    isPlace: boolean,
    look: () => void,
  ): On | null {
    const view = this.#seen.scroller()?.getBoundingClientRect();
    if (view && (x < view.left || x > view.right || y < view.top || y > view.bottom)) return null;
    const point = this.#seen.pointAt(x, y);
    if (!point) return null;
    const { page } = point;
    const map = this.#pages.mapNow(page);
    if (!map) {
      void this.#pages.maps([page]).then(() => this.#pages.mapNow(page) && look());
      return null;
    }
    if (isPlace) return this.#atPlace(map, point, one, from);
    const lands = (to: NumberIn, on: NumberOn): On => ({
      ...{ to, point },
      rect: this.#inWindow(page, seen(on, on.one)),
      line: this.#inWindow(page, seen(on, lineOf(on))),
    });
    // By where each stands alone: what it is to the count is asked of the one that is found. The number itself is no place to land.
    const on = landingOn(map, [point.x, point.y], one.key, ({ thing, one: { at } }) => {
      const { element, steps } = thing.place;
      const there = element && { element, number: { ...from.number, spot: { steps, at } } };
      return !!there && (isSameNumber(there, from) || mayDrop(from, there));
    });
    const to = on && this.#asNumber(on);
    return to && !isSameNumber(to, from) ? lands(to, on) : null;
  }

  /**
   * The same of one that stands at a place: the word that is under the pointer, or, beside the text, the one nearest to it in the
   * line there. Which letter of it is asked for as it is let go of.
   */
  #atPlace(map: PageMap, { page, x, y }: Point, one: MapNumber, from: NumberIn): On | null {
    const at = wordAt(map, [x, y]);
    if (!at) return null;
    const { box, thing, line, word, across } = at;
    const { element, steps } = thing.place;
    if (!element || isFixed({ spot: { steps, at: 0 } })) return null;
    const on = { box, thing, one };
    const mark = seen(on, { x: across, y: line.y, width: 0, height: line.height });
    const over = seen(on, { x: across, y: line.y - 6, width: 0, height: 0 });
    return {
      to: { element, number: { ...from.number, spot: { steps, at: word[2] } } },
      point: { page, x: mark.x, y: mark.y + mark.height / 2 },
      rect: this.#inWindow(page, over),
      line: this.#inWindow(page, { ...mark, x: mark.x - 0.5, width: 1 }),
    };
  }

  async #drop({ page, on: { one }, number: from }: There, { to, point }: On, isPlace: boolean) {
    const [project, at] = [this.#project, this.#at];
    if (isPlace) {
      const spot = await this.letterAt(point);
      if (!spot?.element) return;
      const { element, steps, at: so } = spot;
      const number = { ...from.number, spot: { steps, at: so } };
      dropNumber(project, at, from, { element, number });
      return;
    }
    const among = isOfThePages(project, at, from.number.n)
      ? await this.#between(page, point.page, one.key, from)
      : undefined;
    dropNumber(project, at, from, to, among);
  }

  /**
   * All that a numbering which the pages alone count has on some pages that follow each other, in the order of the text: what a
   * drag over them passes. Their maps are asked for, which are at most those that the pages were scrolled through.
   */
  async #between(from: number, to: number, key: string, like: NumberIn): Promise<NumberIn[]> {
    const [first, last] = [Math.min(from, to), Math.max(from, to)];
    const pages = Array.from({ length: last - first + 1 }, (_, i) => first + i);
    await this.#pages.maps(pages);
    const order = [...numbersOfTexts(this.#project, this.#at).texts.keys()];
    const lane = laneOf(like.number);
    return pages
      .flatMap((n) => [...this.#numbersOnPage(n, key)])
      .filter(({ number }) => laneOf(number) === lane && !isFixed(number))
      .sort(
        (a, b) =>
          order.indexOf(a.element) - order.indexOf(b.element) ||
          compareSpots(a.number.spot, b.number.spot),
      );
  }

  *#numbersOnPage(page: number, key?: string): Generator<NumberIn> {
    const map = this.#pages.mapNow(page);
    if (!map) return;
    for (const on of numbersOn(map)) {
      if (key !== undefined && on.one.key !== key) continue;
      const number = this.#asNumber(on);
      if (number) yield number;
    }
  }

  // ---- places ----

  /** The letter of a text of the writer's at a point of a page, or the word that comes after a space there; nothing where no words are. */
  async letterAt({ page, x, y }: Point): Promise<Spot | null> {
    const map = await this.#pages.map(page);
    const at = map && under(map, x, y);
    if (!at?.thing?.lines || !at.line) return null;
    const near = await this.#pages.nearest(page, x, y);
    if (!near?.element) return null;
    const { line, ...spot } = near;
    return atWord(this.#project, { ...spot, at: letterOn(line, at.x ?? x) });
  }

  /** While *Place numbers* is on: the next number is put at the letter that is pressed. Whether the press was for that. */
  async place(point: Point): Promise<boolean> {
    if (!putting.isOn(this.#project)) return false;
    const spot = await this.letterAt(point);
    return !!spot && putting.press(spot);
  }

  // ---- of what is selected ----

  /**
   * The numbers of the lines that are selected, or of the one that the cursor is on, as the menu in the text has them; and those that
   * the pages alone count, by the maps of the pages that are drawn. Those of one numbering are in the order of the text.
   */
  selected(): NumberIn[] {
    const { paragraphs } = this.#writing;
    const { numberings, texts } = numbersOfTexts(this.#project, this.#at);
    const text = paragraphs && texts.get(paragraphs.element);
    if (!text) return [];
    const { view, element } = paragraphs;
    const isOfLines = ({ number }: NumberIn) => numberings[number.n].of.numbers === 'page-lines';
    const pages = new Set([...this.#seen.near(), this.#writing.stand?.page ?? 0]);
    const others = [...pages]
      .sort((a, b) => a - b)
      .flatMap((n) => [...this.#numbersOnPage(n)])
      .filter(
        (one) => one.element === element && isOfThePages(this.#project, this.#at, one.number.n),
      );
    const counted = others.filter((one) => !isOfLines(one)).map((one) => one.number);
    const meant = numbersMeant(
      ...([this.#project, this.#at, element] as const),
      (all) => numbersSelected(view.state, all),
      counted,
    );
    const onLines = [...pages].flatMap((n) => this.#onLines(n, element));
    const has = new Set(onLines.map(({ number }) => number.n));
    const uncounted = [...pages].flatMap((n) => this.#onUncounted(n, element));
    return [
      ...meant.map((number) => ({ element, number })),
      ...onLines,
      ...uncounted.filter(({ number }) => !has.has(number.n)),
    ];
  }

  /** The numbers of the lines of a page that the cursor is on, or that have something of what is marked, of the numberings that count these. */
  #onLines(page: number, element: string): NumberIn[] {
    const map = this.#pages.mapNow(page);
    const isOn = map && this.#meant(map, page);
    if (!isOn) return [];
    return [...numbersOn(map)].flatMap((on) => {
      if (on.thing.place.element !== element || !isOn(lineOf(on))) return [];
      const number = this.#asNumber(on);
      return number && this.#numbersOf(number) === 'page-lines' ? [number] : [];
    });
  }

  /** The same of the lines of kinds that such a numbering does not count, though it holds there: the page tells of no number at them. */
  #onUncounted(page: number, element: string): NumberIn[] {
    const map = this.#pages.mapNow(page);
    const isOn = map && this.#meant(map, page);
    const { reaching = [] } = numbersOfTexts(this.#project, this.#at).texts.get(element) ?? {};
    const ofLines = reaching.filter(({ of }) => of.numbers === 'page-lines');
    if (!isOn || !ofLines.length || !this.#pages.isAsMade(element)) return [];
    const own = kindsOn(this.#project, this.#at, element);
    const blocks = this.#project.blocksOf(element);
    /** The paragraphs that each such numbering is on for and does not count, by the ways to them. */
    const uncounted = ofLines.map(({ of }) => {
      const before = onBeforeText(this.#project, this.#at, element, of);
      const ways = [...standingIn(blocks, of, before)]
        .filter(({ p, inTable, on }) => on && !countsFor(of, p, inTable, own))
        .map(({ steps }) => JSON.stringify(steps));
      return new Set(ways);
    });
    const things = map.boxes.flatMap((box) => box.things);
    return things.flatMap(({ place, lines = [] }) => {
      const { steps } = place;
      if (place.element !== element) return [];
      const way = JSON.stringify(steps);
      const holding = ofLines.filter((_, nth) => uncounted[nth].has(way));
      return lines
        .filter((line) => line.words.length && isOn(line))
        .flatMap(({ words: [[, , at]] }) =>
          holding.map(({ n, of }) => {
            const number = noNumber({ n, spot: { steps, at }, position: positionOf(of) });
            return { element, number };
          }),
        );
    });
  }

  /** Tells which lines of a page the cursor is on, or have something of what is marked. Nothing where there is no cursor. */
  #meant(map: PageMap, page: number): ((line: Rect) => boolean) | null {
    const { stand, head, mark } = this.#writing;
    if (!head) return null;
    const lit: readonly Rect[] = mark
      ? this.#writing.litOn(map)
      : stand?.page === page
        ? [{ ...stand, width: 0 }]
        : [];
    return ({ x, y, width, height }) => {
      const middle = y + height / 2;
      return lit.some(
        (one) =>
          middle >= one.y &&
          middle <= one.y + one.height &&
          one.x <= x + width + 1 &&
          one.x + one.width >= x - 1,
      );
    };
  }
}
