/**
 * What is moved and sized on a surface by its edges and head
 * (`SurfaceView.svelte`): the pile by its head; a card or a stack by its
 * edges and corner, a picture by its proportions (`sizing.ts`, `shapes.svelte.ts`). While it goes
 * on, the layout reads the place and the size as they are now (`moving`,
 * `sizing`); each is kept when let go, as one step of undo.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { followPointer } from '$lib/ui/pan-zoom.svelte';
import type { CardEdge } from './geometry';
import { PILE, type Laid, type Point } from './layout';
import { sizedBy } from './sizing';

export interface MovingOptions {
  project: () => Project;
  /** The element whose surface it is. */
  at: () => string;
  laid: () => Laid;
  /** The scale of the view: pixels of the screen to one of the surface. */
  scale: () => number;
  /** Whether a card shows the line of where it is kept at its foot. */
  footed: (id: string) => boolean;
  /** The proportions of the picture a card is, its width over its height; none where it is no picture. */
  ratio: (id: string) => number | undefined;
  focus: () => void;
}

export class SurfaceMoving {
  /** A card or a stack being sized, at its size now. */
  sizing = $state<{ id: string; width: number; height: number } | null>(null);
  /** The pile being moved: where it is now. */
  pile = $state<Point | null>(null);
  readonly #o: MovingOptions;
  constructor(options: MovingOptions) {
    this.#o = options;
  }

  /** The pile's head dragged: it is moved. */
  movePile(event: PointerEvent) {
    if (event.button !== 0) return;
    event.stopPropagation();
    this.#o.focus();
    const from = this.#o.laid().pile?.at;
    if (!from) return;
    const k = this.#o.scale();
    followPointer(
      event,
      (_e, dx, dy) => {
        this.pile = { x: Math.round(from.x + dx / k), y: Math.round(from.y + dy / k) };
      },
      (didMove) => {
        const to = this.pile;
        this.pile = null;
        if (!didMove || !to) return;
        const project = this.#o.project();
        project.checkpoint();
        project.placeOnSurface(this.#o.at(), { [PILE]: to });
        project.checkpoint();
      },
    );
  }

  /**
   * An edge of a card or a stack dragged, or its corner: the right edge
   * makes it wider, the lower edge higher, the corner both; a picture keeps
   * its proportions. Kept when let go, as one step of undo.
   */
  resize(event: PointerEvent, id: string, edge: CardEdge) {
    if (event.button !== 0) return;
    event.preventDefault();
    this.#o.focus();
    const project = this.#o.project();
    const from = this.#o.laid().things.find((x) => x.id === id);
    if (!from) return;
    const kind = {
      ratio: from.stack ? undefined : this.#o.ratio(id),
      named: !!project.node(id)?.title,
      footed: this.#o.footed(id),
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
        if (to && (to.width !== from.width || to.height !== from.height)) {
          project.checkpoint();
          project.setCardSize(id, 'width', to.width);
          project.setCardSize(id, 'height', to.height);
          project.checkpoint();
        }
        this.sizing = null;
      },
    );
  }

  /**
   * Two presses on an edge of a card or a stack, or its corner: the usual
   * again. A card that is a picture has one size, its height being its
   * picture's at its width: whichever edge it is, the whole is the usual again.
   */
  usual(id: string, edge: CardEdge) {
    const project = this.#o.project();
    const picture = !!this.#o.ratio(id);
    project.checkpoint();
    if (edge !== 'bottom' || picture) project.setCardSize(id, 'width', null);
    if (edge !== 'right' || picture) project.setCardSize(id, 'height', null);
    project.checkpoint();
  }
}
