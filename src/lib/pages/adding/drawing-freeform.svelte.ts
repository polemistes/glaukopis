/**
 * A shape drawn point by point, as *Freeform* in the menu *Add* has it. A click puts a corner, and a drag a point that a
 * curve goes through, whose handles follow it. With Shift the line to a point keeps to steps of fifteen degrees. A click
 * on the first point closes the shape and ends it; one on the last point, as the second of a double click is, or Enter
 * ends it open. Backspace takes the last point back. Nothing is written before it is ended (`Drawing.drawn`); what is
 * shown meanwhile is `Freeform.svelte`.
 */

import type { ShapePoint, ShapeRun } from '$lib/api/pages';
import { inSteps, isOpen } from '../shapes/runs';
import type { At } from './adding';

/** With Shift the line from the last point keeps to steps of so many degrees. */
const STEPS = 15;

export class Freeform {
  /** The page that it is drawn on: that of its first point. */
  page = $state<number | null>(null);
  /** Its points so far, where they stand on the page, the first drawn first. */
  points = $state.raw<readonly ShapePoint[]>([]);
  /** Where the pointer is, for the line that would come. */
  over = $state.raw<At | null>(null);
  /** The point that is being put, while the button is held; and whether it was dragged. */
  #put: { from: At; dragged: boolean } | null = null;

  #placed(at: At, straight: boolean): At {
    const last = this.points.at(-1);
    return straight && last ? inSteps(last, at, STEPS) : at;
  }

  /**
   * The pointer is pressed at a point of the page. Gives what is drawn where that ends it; a point is met no further from
   * it than `near`.
   */
  press(page: number, at: At, near: number, straight = false): ShapeRun | null {
    const isAt = (p: ShapePoint | undefined) => !!p && Math.hypot(p.x - at.x, p.y - at.y) <= near;
    const { points } = this;
    if (isAt(points[0]) && points.length > 1) {
      const closed = { points: [...points] };
      // There and back is no shape.
      if (!isOpen({ runs: [closed] })) return this.#ended(closed);
    }
    if (isAt(points.at(-1))) return this.end();
    this.page ??= page;
    const { x, y } = this.#placed(at, straight);
    this.points = [...points, { x, y }];
    this.#put = { from: { x, y }, dragged: false };
    return null;
  }

  /** The pointer is moved: what is put gets its handles by that, once it is dragged further than `still`. */
  move(at: At, still: number, straight = false) {
    const put = this.#put;
    if (!put) {
      this.over = this.#placed(at, straight);
      return;
    }
    const { from } = put;
    const to = straight ? inSteps(from, at, STEPS) : at;
    this.over = null;
    if (!put.dragged && Math.hypot(to.x - from.x, to.y - from.y) < still) return;
    put.dragged = true;
    const smooth = {
      ...from,
      in: { x: 2 * from.x - to.x, y: 2 * from.y - to.y },
      out: { x: to.x, y: to.y },
    };
    this.points = [...this.points.slice(0, -1), smooth];
  }

  /** The button is let go of. */
  up() {
    this.#put = null;
  }

  /** The last point is taken back. */
  back() {
    if (this.#put) return;
    this.points = this.points.slice(0, -1);
    if (!this.points.length) this.clear();
  }

  /** It is ended open; nothing where it is no more than a point. */
  end(): ShapeRun | null {
    return this.points.length > 1 ? this.#ended({ open: true, points: [...this.points] }) : null;
  }

  #ended(run: ShapeRun): ShapeRun {
    this.#put = null;
    this.over = null;
    return run;
  }

  /** Nothing is drawn. */
  clear() {
    this.page = null;
    this.points = [];
    this.over = null;
    this.#put = null;
  }
}
