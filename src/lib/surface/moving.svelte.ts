/**
 * What is moved and sized on a surface by its edges and heads
 * (`SurfaceView.svelte`): the pile by its head, within its frame; a frame by
 * its head, with all that is in it; a card, a stack or a frame by its edges
 * and corner, a picture by its proportions (`sizing.ts`). While it goes on, the
 * layout reads the places and the size as they are now (`moving`, `sizing`);
 * each is kept when let go, as one step of undo. The first time a frame is
 * moved or sized, every frame is written where it stands, and none follows
 * the one moved meanwhile: those never placed would else stand after it.
 */

import { SvelteMap } from 'svelte/reactivity';
import type { Project } from '$lib/project/model/project.svelte';
import { followPointer } from '$lib/ui/pan-zoom.svelte';
import { pileMoved } from './dropping';
import type { CardEdge } from './geometry';
import { framesAsLaid, PILE, type Laid, type Point } from './layout';
import { sizedBy } from './sizing';

export interface MovingOptions {
  project: () => Project;
  /** The element whose surface it is. */
  at: () => string;
  laid: () => Laid;
  /** The scale of the view: pixels of the screen to one of the surface. */
  scale: () => number;
  focus: () => void;
}

export class SurfaceMoving {
  /** A card, a stack or a frame being sized, at its size now. */
  sizing = $state<{ id: string; width: number; height: number } | null>(null);
  /** Frames or a pile being moved or pinned: on what, and where each is (in that one's measure), by their names. */
  moving = $state<{ on: string; places: Record<string, Point> } | null>(null);
  /** The proportions of the pictures of cards, as they were shown: not kept anywhere. */
  readonly ratios = new SvelteMap<string, number>();

  readonly #o: MovingOptions;
  constructor(options: MovingOptions) {
    this.#o = options;
  }

  /** Whether a frame has never been placed: the first one moved or sized writes them all. */
  #someUnplaced(): boolean {
    return this.#o.laid().frames.some((f) => !f.placed);
  }

  /** The places and sizes of frames as they are laid out now: all of them the first time, else the one. */
  #keepFrames(id: string, all: boolean) {
    const { places, sizes } = framesAsLaid(this.#o.laid());
    const project = this.#o.project();
    if (all) project.setFrames(this.#o.at(), places, sizes);
    else
      project.setFrames(
        this.#o.at(),
        { [id]: places[id] },
        this.sizing?.id === id ? { [id]: sizes[id] } : {},
      );
  }

  /** The pile's head dragged: it is moved, within its frame. */
  pile(event: PointerEvent, frame: string | null) {
    if (event.button !== 0) return;
    event.stopPropagation();
    this.#o.focus();
    const laid = this.#o.laid();
    const on = frame ?? this.#o.at();
    const from = laid.piles.find((p) => p.frame === frame)?.at;
    if (!from) return;
    const k = this.#o.scale();
    followPointer(
      event,
      (_e, dx, dy) => {
        this.moving = {
          on,
          places: { [PILE]: pileMoved(laid, frame, from, { x: dx / k, y: dy / k }) },
        };
      },
      (didMove) => {
        const was = this.moving;
        this.moving = null;
        if (!didMove || !was) return;
        const project = this.#o.project();
        project.checkpoint();
        project.placeOnSurface(on, was.places);
        project.checkpoint();
      },
    );
  }

  /** A frame's head dragged: it is moved, with all that is in it. */
  frame(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    this.#o.focus();
    const laid = this.#o.laid();
    const f = laid.frames.find((x) => x.id === id);
    if (!f) return;
    const from = f.at;
    const all = this.#someUnplaced();
    const pinned = framesAsLaid(laid).places;
    const k = this.#o.scale();
    followPointer(
      event,
      (_e, dx, dy) => {
        const to = { x: Math.round(from.x + dx / k), y: Math.round(from.y + dy / k) };
        this.moving = { on: this.#o.at(), places: { ...pinned, [id]: to } };
      },
      (didMove) => {
        if (didMove) this.#keepFrames(id, all);
        this.moving = null;
      },
    );
  }

  /**
   * An edge of a card, a stack or a frame dragged, or its corner: the right
   * edge makes it wider, the lower edge higher, the corner both; a picture
   * keeps its proportions. Kept when let go, as one step of undo.
   */
  resize(event: PointerEvent, id: string, edge: CardEdge) {
    if (event.button !== 0) return;
    event.preventDefault();
    this.#o.focus();
    const laid = this.#o.laid();
    const project = this.#o.project();
    const frame = laid.frames.find((f) => f.id === id);
    const thing = laid.things.find((x) => x.id === id);
    const from = frame ?? thing;
    if (!from) return;
    const all = !!frame && this.#someUnplaced();
    if (frame) this.moving = { on: this.#o.at(), places: framesAsLaid(laid).places };
    const kind = {
      frame: !!frame,
      ratio: thing && !thing.stack ? this.ratios.get(id) : undefined,
      named: !!project.node(id)?.title,
    };
    followPointer(
      event,
      (e) => {
        const k = this.#o.scale();
        const dx = (e.clientX - event.clientX) / k;
        const dy = (e.clientY - event.clientY) / k;
        this.sizing = { id, ...sizedBy(from, edge, dx, dy, kind) };
      },
      () => {
        const to = this.sizing;
        if (to && frame) this.#keepFrames(id, all);
        else if (to && (to.width !== from.width || to.height !== from.height)) {
          project.checkpoint();
          project.setCardSize(id, 'width', to.width);
          project.setCardSize(id, 'height', to.height);
          project.checkpoint();
        }
        this.sizing = null;
        this.moving = null;
      },
    );
  }

  /** Two presses on an edge of a card or a stack, or its corner: the usual again. */
  usual(id: string, edge: CardEdge) {
    const project = this.#o.project();
    project.checkpoint();
    if (edge !== 'bottom') project.setCardSize(id, 'width', null);
    if (edge !== 'right') project.setCardSize(id, 'height', null);
    project.checkpoint();
  }
}
