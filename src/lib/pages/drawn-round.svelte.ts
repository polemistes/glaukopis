/**
 * Boxes that are taken together by drawing round them: from where nothing but the page is, or beside
 * the pages, over as many of them as are in view. All that the frame touches is marked while it is
 * drawn, and taken when it is let go of; Escape gives it up. A press that is not dragged is a click.
 *
 * What the other boxes of a page stand on is not taken so: the running text and its notes, the
 * header and the number of the page. They are there on every page, and would be in every frame.
 */

import type { MapBox, PageMap } from '$lib/api/pages';
import type { Rect } from './drawn-boxes';
import type { Pages } from './pages.svelte';
import type { Taking } from './taking.svelte';
import { facingAt, pileAt } from './under';
import { same, wayOf, type Way } from './ways';

/** What the other boxes of a page stand on: what its design has there for the text of the document, and says on every page. */
export const isGround = (box: MapBox): boolean =>
  !box.drawn && (!!box.byLine || !!box.same || ['text', 'notes'].includes(box.carries));

/** Whether nothing is at a point of a page that a press there could be for: no box, or only the room that the running text has left. */
export function isBare(map: PageMap, x: number, y: number): boolean {
  const [front] = pileAt(map, x, y);
  if (!front) return !facingAt(map, x, y);
  return isGround(front.box) && !front.thing && !front.table;
}

/** As much of a page as a box takes, also where it is turned about its middle. */
function boundsOf({ x, y, width, height, turn = 0 }: MapBox): Rect {
  const a = (turn * Math.PI) / 180;
  const [cos, sin] = [Math.abs(Math.cos(a)), Math.abs(Math.sin(a))];
  const [wide, high] = [width * cos + height * sin, width * sin + height * cos];
  return { x: x + (width - wide) / 2, y: y + (height - high) / 2, width: wide, height: high };
}

const touches = (a: Rect, b: Rect) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The boxes of a page that a part of it touches, in points, but those that the others stand on. */
export const boxesRound = (map: PageMap, area: Rect): Way[] =>
  map.boxes.flatMap((box) =>
    !isGround(box) && touches(boundsOf(box), area) ? [wayOf(map, box)] : [],
  );

/** What the view tells of itself. */
export interface Seen {
  /** Where a point of the window is in what holds the pages, in pixels. */
  pointAt(clientX: number, clientY: number): { x: number; y: number } | null;
  /** A part of what holds the pages as it lies on one of them, in points of that. */
  onPage(n: number, area: Rect): Rect;
  /** The pages that are in view. */
  view(): readonly number[];
  /** A frame is begun: what is marked in the text is let go of. */
  begins(): void;
}

/** How far the pointer is moved before it draws, in pixels: a hand that clicks is never quite still. */
const STILL = 3;

export class DrawnRound {
  /** The frame as it is drawn now, in pixels of what holds the pages; nothing where none is. */
  frame = $state.raw<Rect | null>(null);
  /** The boxes it touches. */
  boxes = $state.raw<readonly Way[]>([]);

  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #seen: Seen;
  #from: { x: number; y: number } | null = null;
  /** The click that comes of a drag when the button is let go of is none. */
  #swallow = false;

  constructor(pages: Pages, taking: Taking, seen: Seen) {
    this.#pages = pages;
    this.#taking = taking;
    this.#seen = seen;
  }

  /** A press where a frame may begin, which becomes one where it is dragged. */
  press(event: PointerEvent) {
    this.#swallow = false;
    this.#from = this.#seen.pointAt(event.clientX, event.clientY);
    if (!this.#from) return;
    window.addEventListener('pointermove', this.#move, true);
    window.addEventListener('pointerup', this.#up, true);
    window.addEventListener('pointercancel', this.#stop, true);
    window.addEventListener('keydown', this.#keydown, true);
  }

  #move = (event: PointerEvent) => {
    const [from, to] = [this.#from, this.#seen.pointAt(event.clientX, event.clientY)];
    if (!from || !to) return;
    const [width, height] = [Math.abs(to.x - from.x), Math.abs(to.y - from.y)];
    if (!this.frame) {
      if (Math.hypot(width, height) < STILL) return;
      this.#taking.letGo();
      this.#seen.begins();
    }
    event.preventDefault();
    this.frame = { x: Math.min(from.x, to.x), y: Math.min(from.y, to.y), width, height };
    this.#seek(this.frame);
  };

  #seek(frame: Rect) {
    const view = this.#seen.view();
    // A map that is not there yet is had, and what is on its page is marked as the pointer moves on.
    void this.#pages.maps(view);
    const boxes = view.flatMap((n) => {
      const map = this.#pages.mapNow(n);
      return map ? boxesRound(map, this.#seen.onPage(n, frame)) : [];
    });
    const [now, is] = [this.boxes, (way: Way, i: number) => same(way, boxes[i])];
    if (boxes.length !== now.length || !now.every(is)) this.boxes = boxes;
  }

  #up = () => {
    const { frame, boxes } = this;
    this.#stop();
    if (!frame) return;
    // The click that the press and the letting go make is not one on the page.
    this.#swallow = true;
    setTimeout(() => (this.#swallow = false), 0);
    this.#taking.takeAll(boxes);
  };

  #keydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !this.frame) return;
    event.preventDefault();
    event.stopPropagation();
    this.#stop();
  };

  #stop = () => {
    this.#from = null;
    this.frame = null;
    if (this.boxes.length) this.boxes = [];
    window.removeEventListener('pointermove', this.#move, true);
    window.removeEventListener('pointerup', this.#up, true);
    window.removeEventListener('pointercancel', this.#stop, true);
    window.removeEventListener('keydown', this.#keydown, true);
  };

  /** Whether a click is the end of a frame, and is none. */
  swallowed(): boolean {
    const was = this.#swallow;
    this.#swallow = false;
    return was;
  }

  /** Stops what the pointer does, as the view goes. */
  destroy() {
    this.#stop();
  }
}
