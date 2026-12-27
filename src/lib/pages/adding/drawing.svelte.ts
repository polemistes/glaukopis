/**
 * Drawing what is added to the pages: what was chosen in the menu Add, the
 * drawing itself while the pointer is pressed, and what comes of it when it is
 * let go. A picture is chosen first, and then drawn. One thing is drawn, and
 * then the pointer is as it was; Escape gives it up. What is drawn is one step
 * of undo, and is taken as soon as the pages have been made with it, so that
 * the panel is of it; a box is then written in at once. What is drawn point by point is kept by `freeform.svelte.ts` until it is ended. What each thing says is in `adding.ts`, and how a
 * picture goes into the text in `picture.ts`; the overlay that shows it is
 * `Coming.svelte`.
 */

import { untrack } from 'svelte';
import type { BoxSaid, CarriesSaid, PageMap, ShapeRun } from '$lib/api/pages';
import { pictures } from '$lib/files/pictures.svelte';
import { newForBox } from '$lib/document/boxes';
import type { Project } from '$lib/project/model/project.svelte';
import type { Adjusting } from '../adjusting.svelte';
import { pageToDrawOn } from '../boxes/following';
import { drawBox, type Rect } from '../drawn-boxes';
import type { Pages } from '../pages.svelte';
import { edgesOn, type Edges, type Paper } from '../snapping';
import type { Taking } from '../taking.svelte';
import {
  drawnBetween,
  drawnSaid,
  isDrawn,
  saidOf,
  type Added,
  type Adds,
  type At,
  type Drawn,
} from './adding';
import { pictureFileChosen } from './chosen';
import { Freeform } from './freeform.svelte';
import { elementWith, figureInto, placeFor, type PictureOf } from './picture';

/** So near an edge, in pixels of the window, what is drawn takes hold of it. */
export const NEAR = 6;

/** What is being drawn: on which page, from where to where, and what comes of it. */
export interface Underway {
  page: number;
  paper: Paper;
  from: At;
  to: At;
  drawn: Drawn;
  /** The edges of the page that it can take hold of. */
  edges: Edges;
}

/** What was drawn: its name, the page it was drawn on, with which change of the project, and of which kind it is. */
interface Made {
  name: string;
  page: number;
  said: number;
  figure?: string;
  /** Whether it is a box for text, with nothing in it. */
  bare?: boolean;
}

const NONE: Edges = { xs: [], ys: [] };

export class Drawing {
  /** What is to be drawn, as it was chosen in the menu Add; nothing where nothing is. */
  added = $state<Adds | null>(null);
  /** What is drawn point by point, as far as it has come. */
  readonly freeform = new Freeform();
  /** Of a picture, which: chosen before it is drawn. */
  picture = $state.raw<PictureOf | null>(null);
  /** What the pointer draws while it is pressed. */
  underway = $state.raw<Underway | null>(null);
  /** What a box that is drawn contains, where that was said before (`told/`): it goes on with what another had no room for. */
  carries = $state.raw<CarriesSaid | null>(null);
  /** What was drawn, until the pages have been made with it and it is taken. */
  #drawn = $state.raw<Made | null>(null);
  /** A box that nothing was put into was drawn and is there: it can be written in. */
  writes: (page: number, box: string) => void = () => {};
  /** What was drawn is there, on that part of a page, and is to be seen, though the text beside it is on another by now. */
  shows: (page: number, area: Rect) => void = () => {};

  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #adjusting: Adjusting;
  readonly #project: Project;
  readonly #at: string;
  /** Rises with every choice: a picture that comes after another was chosen is not drawn. */
  #choice = 0;

  constructor(pages: Pages, taking: Taking, adjusting: Adjusting, project: Project, at: string) {
    this.#pages = pages;
    this.#taking = taking;
    this.#adjusting = adjusting;
    this.#project = project;
    this.#at = at;
  }

  /** Takes what was drawn once the pages have been made with it: called as the view is made. */
  follow() {
    $effect(() => {
      const [made, drawn] = [this.#pages.madeWith, this.#drawn];
      void this.#pages.pages;
      if (drawn && made >= drawn.said) untrack(() => void this.#take(drawn));
    });
  }

  /**
   * Something is chosen to be drawn; what is taken is let go of. A picture is
   * asked for first, among the files of this computer.
   */
  async choose(added: Adds) {
    const choice = ++this.#choice;
    this.giveUp();
    this.#taking.letGo();
    if (added !== 'picture') {
      this.added = added;
      return;
    }
    const chosen = await pictureFileChosen();
    if (chosen && choice === this.#choice) await this.pictureFrom(chosen);
  }

  /** A picture is to be drawn, from a file of this computer: it is taken into the library first. */
  async pictureFrom(path: string) {
    const choice = ++this.#choice;
    this.giveUp();
    this.#taking.letGo();
    const picture = await pictures.addFile(path);
    if (!picture || choice !== this.#choice) return;
    this.picture = picture;
    this.added = 'picture';
  }

  /** Nothing is to be drawn, and what was being drawn is not. */
  giveUp() {
    this.added = null;
    this.picture = null;
    this.underway = null;
    this.carries = null;
    this.freeform.clear();
  }

  /** What was drawn point by point is there, on that page alone. */
  async drawn(page: number, run: ShapeRun) {
    this.giveUp();
    const map = await this.#pages.map(page);
    const size = this.#pages.pages[page - 1];
    const said = map && size && drawnSaid([run], map, size);
    if (said) await this.#made(page, map, said);
  }

  /** A box is drawn, one step of undo, and taken once the pages have it: with the element that is made for it, where one is (`contains`). */
  async #made(
    page: number,
    map: PageMap,
    said: BoxSaid,
    { bare = false, contains }: { bare?: boolean; contains?: () => string } = {},
  ) {
    const [project, at] = [this.#project, this.#at];
    const on = await pageToDrawOn(project, at, this.#pages.key, map, said.carries);
    const made: { name?: string | null } = {};
    this.#adjusting.change(() => {
      on.lay();
      const carries = contains && { carries: { element: contains() } };
      made.name = drawBox(project, at, on.map, { ...said, ...carries });
    });
    const { name } = made;
    if (name) this.#drawn = { name, page, said: this.#project.pagesChanged, bare };
  }

  // ---- by the pointer ----

  /** What is drawn from one point to another; nothing where something else is, or nothing. */
  get #between(): Added | null {
    return this.added === 'freeform' ? null : this.added;
  }

  /**
   * The drawing begins at a point of a page, in points, or beside it: then it begins as far out as the page is printed.
   * With `beside` the page that faces it is seen beside it, and what is drawn may go on there.
   */
  begin(page: number, at: At, beside: boolean) {
    const added = this.#between;
    if (!added) return;
    const paper = this.#pages.paper(page, beside);
    const map = this.#pages.mapNow(page);
    if (!paper) return;
    // A map that is not there yet is had while it is drawn: until then nothing is taken hold of.
    if (!map) void this.#pages.map(page);
    const edges = map ? edgesOn(map, paper) : NONE;
    const drawn = drawnBetween(added, at, at, edges, 0, paper);
    this.underway = { page, paper, from: at, to: at, drawn, edges };
  }

  /** So many times as high as it is wide what is drawn is to be: an image keeps its form, and all else is with Shift as wide as it is high. */
  #form(even: boolean): number | null {
    const { width, height } = this.picture ?? {};
    return width && height ? height / width : even ? 1 : null;
  }

  /** The pointer is moved to a point of the page that is drawn on; `near` is how near an edge is taken hold of, in points, and `even` whether it is to be as wide as it is high. */
  move(to: At, near: number, even = false) {
    const [now, added] = [this.underway, this.#between];
    if (!now || !added) return;
    const map = this.#pages.mapNow(now.page);
    const edges = now.edges === NONE && map ? edgesOn(map, now.paper) : now.edges;
    const drawn = drawnBetween(added, now.from, to, edges, near, now.paper, this.#form(even));
    this.underway = { ...now, to, drawn, edges };
  }

  /**
   * The pointer is let go of: what was drawn is there, on that page alone.
   * A press that drew nothing leaves the pointer drawing.
   */
  async end() {
    const [now, added, picture, carries] = [
      this.underway,
      this.#between,
      this.picture,
      this.carries,
    ];
    this.underway = null;
    if (!now || !added || !isDrawn(now.drawn)) return;
    this.giveUp();
    const map = await this.#pages.map(now.page);
    const size = this.#pages.pages[now.page - 1];
    if (!map || !size) return;
    if (added === 'picture') {
      if (picture) await this.#picture(now, map, size, picture);
      return;
    }
    const said = saidOf(added, now.drawn, map, size);
    const bare = added === 'box' && !carries;
    await this.#made(now.page, map, carries ? { ...said, carries } : said, { bare });
  }

  /** A picture is put into the text nearest to where it was drawn, and placed there; on a page with no text it gets a box, with an element of its own. */
  async #picture(now: Underway, map: PageMap, size: { width: number }, picture: PictureOf) {
    const count = this.#pages.pages.length;
    const next = now.page < count ? await this.#pages.map(now.page + 1) : null;
    const into = placeFor(this.#project, map, next, now.drawn.rect);
    if (!into) {
      const contains = () => newForBox(this.#project, this.#at, elementWith(picture));
      return this.#made(now.page, map, saidOf('picture', now.drawn, map, size), { contains });
    }
    const made: { name?: string | null; figure?: string | null } = {};
    this.#adjusting.change(() => {
      made.figure = figureInto(this.#project, into, picture);
      if (!made.figure) return;
      const said = saidOf('picture', now.drawn, map, size, made.figure);
      const home = { element: into.element, steps: into.steps };
      made.name = drawBox(this.#project, this.#at, map, said, home);
    });
    const { name, figure } = made;
    if (name && figure)
      this.#drawn = { name, figure, page: now.page, said: this.#project.pagesChanged };
  }

  /** Takes what was drawn, on its page or one near it, where the pages have been made with it. */
  async #take(drawn: Made) {
    this.#drawn = null;
    const count = this.#pages.pages.length;
    const boxed = drawn.figure ? this.#pages.boxed[drawn.figure]?.[0] : undefined;
    const near = [boxed ?? drawn.page, drawn.page, drawn.page + 1, drawn.page - 1, drawn.page + 2];
    for (const n of [...new Set(near)].filter((n) => n >= 1 && n <= count)) {
      const map = await this.#pages.map(n);
      const box = map?.boxes.find((one) => one.name === drawn.name);
      if (!box) continue;
      void this.#taking.take({ page: n, box: { name: drawn.name, nth: 0 } });
      this.shows(n, box);
      if (drawn.bare) this.writes(n, drawn.name);
      return;
    }
  }
}
